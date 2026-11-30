const mongoose = require('mongoose');
const axios = require('axios');
const retry = require('retry'); // Importing the retry library
const AdmZip = require('adm-zip');
const {
    projects,
    Student,
    url,
    geminiapi,
    plagarismapi,
    plagiarismapi,
} = require('../settings/env.js');
const { MongoClient, GridFSBucket, ObjectId } = require('mongodb');
const { GoogleGenAI } = require('@google/genai');

const RAPIDAPI_HOST =
    'plagiarism-checker-and-auto-citation-generator-multi-lingual.p.rapidapi.com';
const RAPIDAPI_URL = `https://${RAPIDAPI_HOST}/plagiarism`;


const mongoURI = url;

// Use the database from the connection string (same db the Mongoose models
// use). Do NOT fall back to a hardcoded name: uploads and reads must share
// one database or media becomes unservable (C3).
const client = new MongoClient(mongoURI);

let db;

// Function to connect to MongoDB with retry logic
async function connectWithRetry() {
    const operation = retry.operation({
        retries: 5, // Number of retries
        factor: 2, // Exponential backoff factor
        minTimeout: 1000, // Minimum timeout in milliseconds
        maxTimeout: 5000, // Maximum timeout in milliseconds
    });

    return new Promise((resolve, reject) => {
        operation.attempt(async () => {
            try {
                await client.connect();
                db = client.db();
                resolve();
            } catch (err) {
                if (operation.retry(err)) {
                    console.error('Error connecting to MongoDB, retrying...');
                    return;
                }
                reject(err);
            }
        });
    });
}

connectWithRetry().catch((error) => {
    console.error('MongoDB connection error:', error);
});

// Max sizes (bytes) enforced server-side on uploads.
const MAX_UPLOAD_TOTAL_BYTES = 12 * 1024 * 1024;
const MAX_ZIP_ENTRIES = 2000;
const MAX_ZIP_FILE_BYTES = 2 * 1024 * 1024;
const MAX_ZIP_TOTAL_BYTES = 15 * 1024 * 1024;
const MAX_TEAM_MEMBERS = 20;
const MAX_EXTRA_PHOTOS = 10;

// Paid external APIs (Gemini, RapidAPI) share one per-user budget so a single
// account cannot drain the project keys. Counters live in MongoDB because the
// production deployment is serverless; there is deliberately no in-memory
// fallback, so requests fail closed (503) if the limit cannot be enforced.
const PAID_API_RATE_LIMIT_MAX = 10;
const PAID_API_RATE_LIMIT_WINDOW_MS = 60 * 1000;
// Input caps so one account cannot bill large prompts against the project keys.
const MAX_EXPLAIN_CODE_CHARS = 20000;
const MAX_PLAGIARISM_TEXT_CHARS = 20000;
const RATE_LIMIT_COLLECTION = 'apiRateLimits';
const RATE_LIMIT_EPOCH = new Date(0);
// Cap how long a paid request waits for a reconnect before failing closed.
const RECONNECT_TIMEOUT_MS = 3000;
// Minimum gap between background reconnect attempts when MongoDB is down.
const RECONNECT_INTERVAL_MS = 5000;
let rateLimitIndexPromise = null;
let rateLimitIndexReady = false;
let reconnectPromise = null;
let lastReconnectAttempt = 0;

// Retry the MongoDB connection in the background: the boot-time
// connectWithRetry runs once, so without this the paid endpoints would stay
// 503 forever after a transient outage. Never rejects and never leaves an
// unhandled rejection; requests wait at most RECONNECT_TIMEOUT_MS.
const ensureDb = () => {
    if (db) return Promise.resolve(db);
    const now = Date.now();
    if (now - lastReconnectAttempt < RECONNECT_INTERVAL_MS) {
        return Promise.resolve(db);
    }
    lastReconnectAttempt = now;
    if (!reconnectPromise) {
        reconnectPromise = client
            .connect()
            .then(
                () => {
                    db = client.db();
                },
                (error) => {
                    console.error('MongoDB reconnect attempt failed:', error.message);
                }
            )
            .finally(() => {
                reconnectPromise = null;
            });
    }
    const timeout = new Promise((resolve) => setTimeout(resolve, RECONNECT_TIMEOUT_MS));
    return Promise.race([reconnectPromise, timeout]).then(() => db);
};

// Resolves true once the TTL index exists. A failure is NOT cached: the next
// paid call retries, and until it succeeds paid calls fail closed (503) so
// apiRateLimits can never grow unbounded without expiry.
const ensureRateLimitIndex = () => {
    if (rateLimitIndexReady) return Promise.resolve(true);
    if (!rateLimitIndexPromise) {
        rateLimitIndexPromise = db
            .collection(RATE_LIMIT_COLLECTION)
            .createIndex({ resetAt: 1 }, { expireAfterSeconds: 0 })
            .then(
                () => {
                    rateLimitIndexReady = true;
                    return true;
                },
                (error) => {
                    console.error('Failed to create rate limit index:', error.message);
                    rateLimitIndexPromise = null;
                    return false;
                }
            );
    }
    return rateLimitIndexPromise;
};

// The signed-in account must have completed signup (status 1). Sessions left
// over from an unfinished signup only have loggedInemail and must not be able
// to spend the paid API keys.
const getPaidApiUser = (req) => {
    const mail = req.session ? req.session.loggedInemail : undefined;
    if (!mail || req.session.status !== 1) return null;
    return mail;
};

const takeRateLimit = async (key, max, windowMs) => {
    await ensureDb();
    if (!db) return { unavailable: true };

    try {
        if (!(await ensureRateLimitIndex())) return { unavailable: true };
        const collection = db.collection(RATE_LIMIT_COLLECTION);
        const now = new Date();
        const resetAt = new Date(now.getTime() + windowMs);

        // Single atomic upsert: reset the bucket when the window has elapsed,
        // otherwise increment it. A read-then-write would let concurrent
        // requests all reset to count=1 at the window boundary.
        const bucket = await collection.findOneAndUpdate(
            { _id: key },
            [
                {
                    $set: {
                        count: {
                            $cond: [
                                { $lte: [{ $ifNull: ['$resetAt', RATE_LIMIT_EPOCH] }, now] },
                                1,
                                { $add: [{ $ifNull: ['$count', 0] }, 1] },
                            ],
                        },
                        resetAt: {
                            $cond: [
                                { $lte: [{ $ifNull: ['$resetAt', RATE_LIMIT_EPOCH] }, now] },
                                resetAt,
                                '$resetAt',
                            ],
                        },
                    },
                },
            ],
            { upsert: true, returnDocument: 'after' }
        );
        if (!bucket) return { unavailable: true };

        if (bucket.count > max) {
            const resetMs = bucket.resetAt?.getTime?.() ?? resetAt.getTime();
            return {
                allowed: false,
                retryAfter: Math.max(1, Math.ceil((resetMs - Date.now()) / 1000)),
            };
        }
        return { allowed: true };
    } catch (error) {
        console.error('Rate limit store error:', error.message);
        return { unavailable: true };
    }
};

const enforceRateLimit = async (res, key, max, windowMs) => {
    const result = await takeRateLimit(key, max, windowMs);
    if (result.allowed) return true;
    if (result.unavailable) {
        res.status(503).json({ error: 'Rate limiting unavailable, try again shortly' });
        return false;
    }

    res.set('Retry-After', String(result.retryAfter));
    res.status(429).json({ error: 'Too many requests, please try again later' });
    return false;
};

const approxBase64Bytes = (b64) =>
    typeof b64 === 'string' ? Math.floor(b64.length * 3 / 4) : 0;

const details = async (req, res) => {
    try {
        if (!db) {
            throw new Error('MongoDB connection not established.');
        }
        // Only signed-in college accounts may publish projects (H2).
        const uploaderMail = req.session ? req.session.loggedInemail : undefined;
        const uploaderCollege = req.session ? req.session.loggedInCollege : undefined;
        if (!uploaderMail || req.session.typeofuser !== 1 || !uploaderCollege) {
            return res.status(401).json({ error: 'College sign-in required' });
        }

        const {
            file,
            filename,
            video,
            videoname,
            photos,
            photoname,
            title,
            description,
            languages,
            domain,
            profilePhoto,
            teams,
        } = req.body;
        if (!title || !description || !domain) {
            return res
                .status(400)
                .json({ error: 'Title, description and domain are required' });
        }
        const teamList = Array.isArray(teams) ? teams.slice(0, MAX_TEAM_MEMBERS) : [];
        const languageList = Array.isArray(languages) ? languages : [];
        const photoList = Array.isArray(photos) ? photos.slice(0, MAX_EXTRA_PHOTOS) : [];
        let photoIds = [];
        let videoId;
        let profilePhotoId;
        let fileId;

        // Server-side total-size guard (base64 payloads, H4).
        const totalBytes =
            approxBase64Bytes(file) +
            approxBase64Bytes(video) +
            approxBase64Bytes(profilePhoto) +
            photoList.reduce((n, p) => n + approxBase64Bytes(p), 0);
        if (totalBytes > MAX_UPLOAD_TOTAL_BYTES) {
            return res.status(413).json({ error: 'Upload exceeds size limit' });
        }

        // Trust-but-verify: every team member must exist AND belong to the
        // uploader's college (H2). Unverified ids are rejected, not attached.
        let updatedTeams = [];
        let studentIds = [];
        if (teamList.length > 0) {
            const rawIds = [];
            for (const student of teamList) {
                if (student && ObjectId.isValid(student._id)) {
                    rawIds.push(new mongoose.Types.ObjectId(student._id));
                }
            }
            if (rawIds.length !== teamList.length) {
                return res.status(400).json({ error: 'Invalid team member id' });
            }
            const verified = await Student.find({
                _id: { $in: rawIds },
                college_name: uploaderCollege,
            }).select('student_name');
            if (verified.length !== rawIds.length) {
                return res.status(403).json({
                    error: 'Team members must belong to your college',
                });
            }
            const nameById = new Map(verified.map((s) => [String(s._id), s.student_name]));
            updatedTeams = rawIds.map((id) => ({
                id,
                stuname: nameById.get(String(id)),
            }));
            studentIds = rawIds;
        }

        // Upload file to GridFS
        const uploadFile = async (data, name) => {
            const buffer = Buffer.from(data, 'base64');
            const bucket = new GridFSBucket(db);
            const uploadStream = bucket.openUploadStream(name);
            const fileId = uploadStream.id;

            await new Promise((resolve, reject) => {
                uploadStream.end(buffer, (error) => {
                    if (error) {
                        console.error(`Error uploading ${name}:`, error);
                        reject(error);
                    } else {
                        resolve(fileId);
                    }
                });
            });

            return fileId;
        };

        const uploadPhotoPromises = photoList.map(async (photo, i) => {
            const photoId = await uploadFile(photo, `photo_${i}`);
            photoIds.push(photoId);
        });
        await Promise.all(uploadPhotoPromises);

        videoId = videoname ? await uploadFile(video, videoname) : null;
        profilePhotoId = profilePhoto
            ? await uploadFile(profilePhoto, 'profilePhoto')
            : null;
        fileId = filename ? await uploadFile(file, filename) : null;

        // Save project details to MongoDB
        const newproj = new projects({
            Domain: domain,
            Skills: languageList,
            College: req.session.loggedInCollege,
            Project_Name: title.charAt(0).toUpperCase() + title.slice(1),
            Likes: 0,
            Description: description,
            Date: new Date(),
            photo: profilePhotoId,
            Video: videoId,
            Students: updatedTeams,
            photos: photoIds,
            File: fileId,
        });

        await newproj.save();
        const updateStudentSkills = async (
            studentId,
            newSkills,
            domain,
            projectId
        ) => {
            try {
                const studentsCollection = db.collection('students');

                const student = await studentsCollection.findOne({
                    _id: studentId,
                });

                if (student) {
                    const existingSkills = new Set(student.skills || []);

                    newSkills.forEach((skill) => existingSkills.add(skill)); // Add new skills avoiding duplicates

                    const updatedDomains = Array.from(
                        new Set([...(student.Domains || []), domain])
                    ); // Add new domain avoiding duplicates

                    await studentsCollection.updateOne(
                        { _id: studentId },

                        {
                            $set: {
                                skills: [...existingSkills],

                                projects: [
                                    ...(student.projects || []),
                                    projectId,
                                ],

                                Domains: updatedDomains,
                            },
                        }
                    );

                } else {
                    console.error(`Student with ID ${studentId} not found`);
                }
            } catch (error) {
                console.error(
                    'Error updating student skills, projects, and domain:',
                    error
                );
            }
        };

        const projectId = new mongoose.Types.ObjectId(newproj._id);

        // Update skills for students
        for (const studentId of studentIds) {
            await updateStudentSkills(studentId, languageList, domain, projectId);
        }

        res.status(200).json({
            message: 'Project details saved successfully',
            error: 'ok',
        });
    } catch (error) {
        console.error('Error uploading project details:', error);
        res.status(500).json({ error: 'Error uploading project details' });
    }
};

const getFile = async (req, res) => {
    const fileId = req.body.data;
    try {
        if (!req.session || !req.session.loggedInemail) {
            return res.status(401).send('Sign-in required');
        }
        if (!ObjectId.isValid(fileId)) {
            return res.status(400).send('Invalid file id');
        }
        if (!db) {
            throw new Error('MongoDB connection not established.');
        }
        const bucket = new GridFSBucket(db);

        const fileDocument = await db
            .collection('fs.files')
            .findOne({ _id: new ObjectId(fileId) });
        if (!fileDocument) {
            return res.status(404).send('File not found');
        }

        // Store the filename in a variable
        const filename = fileDocument.filename;

        const downloadStream = bucket.openDownloadStream(new ObjectId(fileId));

        let data = [];
        let streamed = 0;
        let tooLarge = false;
        downloadStream.on('data', (chunk) => {
            streamed += chunk.length;
            if (streamed > MAX_ZIP_TOTAL_BYTES) {
                tooLarge = true;
                downloadStream.destroy();
                return;
            }
            data.push(chunk);
        });

        downloadStream.on('end', async () => {
            try {
                if (tooLarge) {
                    return res.status(413).send('Archive too large');
                }
                const buffer = Buffer.concat(data);
                if (buffer.length > MAX_ZIP_TOTAL_BYTES) {
                    return res.status(413).send('Archive too large');
                }
                const zip = new AdmZip(buffer);
                const zipEntries = zip.getEntries();
                if (zipEntries.length > MAX_ZIP_ENTRIES) {
                    return res.status(413).send('Archive has too many files');
                }
                const folderStructure = getFolderStructure(zipEntries);
                const fileContents = {};
                let extracted = 0;
                zipEntries.forEach((zipEntry) => {
                    const textFileExtensions = [
                        '.txt', '.csv', '.json', '.xml', '.yml', '.md',
                        '.html', '.js', '.jsx', '.ts', '.tsx', '.css',
                        '.scss', '.sass', '.less', '.py', '.cpp', '.c',
                        '.cs', '.java', '.php', '.rb', '.go', '.rs',
                        '.swift', '.kt', '.d.ts', '.LICENSE',
                    ];
                    if (
                        textFileExtensions.some((ext) =>
                            zipEntry.name.endsWith(ext)
                        )
                    ) {
                        const fileContentsBuffer = zipEntry.getData();
                        if (fileContentsBuffer.length > MAX_ZIP_FILE_BYTES) {
                            return; // skip oversized file, keep the rest
                        }
                        extracted += fileContentsBuffer.length;
                        if (extracted > MAX_ZIP_TOTAL_BYTES) {
                            return;
                        }
                        const contents = fileContentsBuffer.toString('utf8');
                        fileContents[zipEntry.entryName] = contents;
                    }
                });
                res.status(200).json({
                    filename,
                    folderStructure,
                    fileContents,
                });
            } catch (error) {
                console.error('Error extracting zip file:', error);
                res.status(500).send(
                    'Internal Server Error - Invalid Zip Format'
                );
            }
        });

        downloadStream.on('error', (error) => {
            if (tooLarge) {
                if (!res.headersSent) {
                    return res.status(413).send('Archive too large');
                }
                return;
            }
            console.error('Error fetching file:', error);
            res.status(500).send(`Error fetching file ${filename}`);
        });
        downloadStream.on('close', () => {
            if (tooLarge && !res.headersSent) {
                res.status(413).send('Archive too large');
            }
        });
    } catch (error) {
        console.error('Error fetching file content:', error);
        res.status(500).send('Internal Server Error');
    }
};
function getFolderStructure(zipEntries) {
    const folderStructure = {};

    zipEntries.forEach((zipEntry) => {
        const pathComponents = zipEntry.entryName.split('/');
        let currentFolder = folderStructure;

        pathComponents.forEach((component, index) => {
            if (index === pathComponents.length - 1) {
                currentFolder[component] = null;
            } else {
                if (!currentFolder[component]) {
                    currentFolder[component] = {};
                }
                currentFolder = currentFolder[component];
            }
        });
    });

    return folderStructure;
}

const explainCode = async (req, res) => {
  try {
    const mail = getPaidApiUser(req);
    if (!mail) {
      return res.status(401).json({ error: 'Sign-in required' });
    }
    if (!req.body || typeof req.body.data !== 'string' || req.body.data.trim() === '') {
      return res.status(400).json({ error: 'Missing code to explain' });
    }
    if (req.body.data.length > MAX_EXPLAIN_CODE_CHARS) {
      return res.status(413).json({ error: 'Code to explain is too large' });
    }
    if (!geminiapi) {
      return res.status(500).json({ error: 'Code explanation is not configured' });
    }
    // Rate-limit just before the paid call so invalid requests never burn quota.
    if (!(await enforceRateLimit(
      res,
      `paidapi:${mail}`,
      PAID_API_RATE_LIMIT_MAX,
      PAID_API_RATE_LIMIT_WINDOW_MS
    ))) {
      return;
    }
    const code = "Use only normal text. Don't use markdown. Explain the following code:-  " + req.body.data;

    const ai = new GoogleGenAI({ apiKey: geminiapi });
    const model = 'gemini-2.5-flash';
    const result = await ai.models.generateContent({
      model,
      contents: [{ role: 'user', parts: [{ text: code }] }],
      generationConfig: {
        temperature: 1,
        topK: 1,
        topP: 1,
        maxOutputTokens: 2048,
        response_mime_type: 'text/plain'
      },
      safetySettings: [
        { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_ONLY_HIGH' },
        { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_ONLY_HIGH' },
        { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_ONLY_HIGH' },
        { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_ONLY_HIGH' },
      ],
    }); 

    res.status(200).json({ ans: result.text });
  } catch (error) {
    console.error('Error explaining code:', error.message);
    res.status(500).json({ error: 'Failed to explain code' });
  }
};

const checkPlagarism = async (req, res) => {
    const mail = getPaidApiUser(req);
    if (!mail) {
        return res.status(401).json({ error: 'Sign-in required' });
    }
    const body = req.body || {};
    const textToCheck = body.textToCheck;
    if (typeof textToCheck !== 'string' || textToCheck.trim() === '') {
        return res.status(400).json({ error: 'Missing text to check' });
    }
    if (textToCheck.length > MAX_PLAGIARISM_TEXT_CHARS) {
        return res.status(413).json({ error: 'Text to check is too large' });
    }
    const rapidApiKey = plagiarismapi || plagarismapi;
    if (!rapidApiKey) {
        return res.status(500).json({ error: 'Plagiarism check is not configured' });
    }
    // Rate-limit just before the paid call so invalid requests never burn quota.
    if (!(await enforceRateLimit(
        res,
        `paidapi:${mail}`,
        PAID_API_RATE_LIMIT_MAX,
        PAID_API_RATE_LIMIT_WINDOW_MS
    ))) {
        return;
    }
    const options = {
        method: 'POST',
        url: RAPIDAPI_URL,
        headers: {
            'content-type': 'application/json',
            'X-RapidAPI-Key': rapidApiKey,
            'X-RapidAPI-Host': RAPIDAPI_HOST,
        },
        data: {
            text: textToCheck,
            language: 'en',
            includeCitations: body.includeCitations || false,
            scrapeSources: body.scrapeSources || false,
        },
    };

    try {
        const response = await axios.request(options);
        const answer = response.data.percentPlagiarism;
        res.json(answer);
    } catch (error) {
        console.error('Plagiarism check failed:', error.message);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};
const checkPlagiarism = checkPlagarism;

const getPhoto = async (req, res) => {
    try {
        if (!req.session || !req.session.loggedInemail) {
            return res.status(401).json({ message: 'Sign-in required' });
        }
        if (!db) {
            return res.status(503).json({ message: 'Storage not ready' });
        }
        const photoId = req.body.photoId; // Your photoId
        const bucket = new GridFSBucket(db);

        // Check if photoId is valid
        if (!ObjectId.isValid(photoId)) {
            return res.status(400).json({ message: 'Invalid photoId' });
        }

        const fileId = new ObjectId(photoId);
        const file = await bucket.find({ _id: fileId }).next();

        // Check if file exists
        if (!file) {
            return res.status(404).json({ message: 'File not found' });
        }

        // Set appropriate content type
        if (file.contentType) {
            res.set('Content-Type', file.contentType);
        }

        // Read output to browser

        const downloadStream = bucket.openDownloadStream(fileId);
        downloadStream.on('error', () => {
            if (!res.headersSent) {
                res.status(404).json({ message: 'File not found' });
            }
        });
        downloadStream.pipe(res);
    } catch (error) {
        console.error('Error getting photo:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};
const uploadProfilePhoto = async (req, res) => {
  try {
    const { profilePhoto, pphotoname, userId } = req.body;
    if (!profilePhoto || !pphotoname || !userId) {
      return res.status(400).json({ success: false, message: 'Missing photo data' });
    }
    if (!ObjectId.isValid(userId)) {
      return res.status(400).json({ success: false, message: 'Invalid user id' });
    }
    // Only the signed-in owner may change their own photo (C2).
    const ownerMail = req.session ? req.session.loggedInemail : undefined;
    if (!ownerMail) {
      return res.status(401).json({ success: false, message: 'Sign-in required' });
    }
    const owner = await Student.findOne({ email_address: ownerMail }).select('_id');
    if (!owner || String(owner._id) !== String(userId)) {
      return res.status(403).json({ success: false, message: 'Not your profile' });
    }
    let buffer;
    try {
      buffer = Buffer.from(profilePhoto, 'base64');
    } catch (e) {
      return res.status(400).json({ success: false, message: 'Invalid photo encoding' });
    }
    const bucket = new GridFSBucket(db);

    // Adjust the content type based on your actual content type
    const contentType = 'image/jpeg';

    const uploadStream = bucket.openUploadStream(pphotoname, { contentType });
    const fileId = uploadStream.id;

    await new Promise((resolve, reject) => {
        uploadStream.end(buffer, (error) => {
            if (error) {
                console.error(`Error uploading ${pphotoname}:`, error);
                reject(error);
            } else {
                resolve(fileId);
            }
        });
    });

    // Update student document with fileId
    const studentsCollection = db.collection('students');
    const filter = { _id: new ObjectId(userId) };
    const updateDoc = { $set: { photo: fileId } };
    const result = await studentsCollection.updateOne(filter, updateDoc);

    if (result.modifiedCount === 1) {
        res.json({
            success: true,
            message: 'Profile photo updated successfully.',
        });
    } else {
        res.status(404).json({ success: false, message: 'Student not found.' });
    }
  } catch (error) {
    console.error('Error uploading profile photo:', error.message);
    res.status(500).json({ success: false, message: 'Failed to upload photo' });
  }
};

const updateDescription = async (req, res) => {
    try {
        const { studentDescription, studentorganization, studentfield, userId } =
            req.body;
        if (!userId || !ObjectId.isValid(userId)) {
            return res.status(400).send('Invalid user id.');
        }
        // Only the signed-in owner may edit their own profile (C2).
        const ownerMail = req.session ? req.session.loggedInemail : undefined;
        if (!ownerMail) {
            return res.status(401).send('Sign-in required.');
        }
        const owner = await Student.findOne({ email_address: ownerMail }).select('_id');
        if (!owner || String(owner._id) !== String(userId)) {
            return res.status(403).send('Not your profile.');
        }
        const student = await Student.findById(userId);
        if (!student) {
            return res.status(404).send('Student not found.');
        }
        if (studentDescription !== undefined) {
            student.Description = studentDescription;
        }
        if (studentorganization) {
            student.college_name = studentorganization;
        }
        if (studentfield) {
            student.field_name = studentfield;
        }
        await student.save();
        res.status(200).send('Description updated successfully.');
    } catch (error) {
        console.error('Error updating description:', error.message);
        res.status(500).send('An error occurred while updating description.');
    }
};

module.exports = {
    details,
    getFile,
    explainCode,
    checkPlagarism,
    checkPlagiarism,
    getPhoto,
    uploadProfilePhoto,
    updateDescription,
};
