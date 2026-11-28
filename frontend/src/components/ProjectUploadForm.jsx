import React, { useState, useCallback } from "react";
import axios from "axios";
import {
  X,
  Upload,
  FileArchive,
  Video,
  ImagePlus,
  ShieldCheck,
  ShieldAlert,
  Check,
  CircleDashed,
  ListChecks,
  UserRound,
  Files,
  Info,
  CloudUpload,
} from "lucide-react";
import Header from "./hrheader";
import Uploadsuccess from "./uploadsuccess";
import Uploadpending from "./uploadpending";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Badge } from "./ui/badge";
import { Alert, AlertTitle, AlertDescription } from "./ui/alert";
import { Spinner } from "./ui/spinner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "./ui/dialog";
import { PageHeader } from "./brand";
import { BACKEND_URL } from "../lib/backend";
import { cn } from "../lib/utils";

const DOMAINS = [
  "Web development",
  "App development",
  "Data Science and Analytics",
  "Game development",
  "Cyber Security",
  "Artificial Intelligence and Robotic",
  "Embedded systems and IOT(Sensors)",
  "E-Commerce and Marketplace development",
  "Healthcare",
  "Software development",
  "Any",
];

function StepBadge({ n }) {
  return (
    <span className="bg-brand-gradient grid h-9 w-9 shrink-0 place-items-center rounded-xl text-sm font-bold text-white shadow-lg shadow-indigo-600/25">
      {n}
    </span>
  );
}

export default function ProjectUploadForm() {
  const [photos, setPhotos] = useState([]);
  const [video, setVideo] = useState(null);
  const [file, setFile] = useState(null);
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [photoname] = useState("");
  const [videoname, setVideoName] = useState("");
  const [filename, setFileName] = useState("");
  const [pphotoname, setProfilePhotoName] = useState("");
  const [fileSize, setFileSize] = useState(0);
  const [videoSize, setVideoSize] = useState(0);
  const [profilePhotoSize, setProfilePhotoSize] = useState(0);
  const [photosSize, setPhotosSize] = useState(0);
  const CategoryData = useCallback(() => {}, []);
  const [languages, setLanguages] = useState([]);
  const [teams, setTeams] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [teamInputValue, setTeamInputValue] = useState("");
  const [suggestions2, setSugesstions2] = useState([]);
  const [suggestions3, setSugesstions3] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [domain, setDomain] = useState("");
  const [plagiarismValue, setPlagiarismValue] = useState(0);
  const [plagiarismErrorMessage, setPlagiarismErrorMessage] = useState("");
  const [display, setDisplay] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [dragOver, setDragOver] = useState(null);

  const handleInputChange = async (event) => {
    const value = event.target.value;
    setInputValue(value);
    if (value.trim() === "") { setSugesstions2([]); return; }
    try {
      const response = await axios.get(
        `${BACKEND_URL}/en/getskills?term=${encodeURIComponent(value)}&languages=${encodeURIComponent(languages)}`
      );
      setSugesstions2(response.data);
    } catch (error) {
      console.error("Error fetching suggestions:", error);
    }
  };

  const handleTeamInputChange = async (event) => {
    const value = event.target.value;
    setTeamInputValue(value);
    if (value.trim() === "") { setSugesstions3([]); return; }
    try {
      const response = await axios.get(
        `${BACKEND_URL}/en/getteam?term=${encodeURIComponent(value)}&teams=${encodeURIComponent(teams)}`
      );
      setSugesstions3(response.data);
    } catch (error) {}
  };

  const handleKeyDown = (suggestion) => {
    addLanguage(suggestion.trim());
    setInputValue("");
    setSugesstions2([]);
  };
  const handleTeamKeyDown = (suggestion) => {
    addTeamMember(suggestion);
    setTeamInputValue("");
    setSugesstions3([]);
  };

  const addLanguage = (l) => setLanguages([...languages, l]);
  const addTeamMember = (m) => setTeams([...teams, m]);
  const removeLanguage = (i) => setLanguages(languages.filter((_, x) => x !== i));
  const removeTeamMember = (i) => setTeams(teams.filter((_, x) => x !== i));

  function handleProfilePhoto(event) {
    const f = event.target.files[0];
    if (!f) { alert("No photo selected"); return; }
    setProfilePhotoSize(f.size / (1024 * 1024));
    const reader = new FileReader();
    reader.onloadend = () => setProfilePhoto(reader.result.split(",")[1]);
    reader.readAsDataURL(f);
    setProfilePhotoName(event.target.value.replace("C:\\fakepath\\", ""));
    alert("photo uploaded");
  }

  function handleVideoChange(event) {
    const f = event.target.files[0];
    if (!f) { alert("No video selected"); return; }
    setVideoSize(f.size / (1024 * 1024));
    const reader = new FileReader();
    reader.onloadend = () => setVideo(reader.result.split(",")[1]);
    reader.readAsDataURL(f);
    setVideoName(event.target.value.replace("C:\\fakepath\\", ""));
    alert("uploaded video");
  }

  function handlePhotoChange(event) {
    const f = event.target.files[0];
    if (!f) { alert("No photo selected"); return; }
    setPhotosSize((s) => s + f.size / (1024 * 1024));
    const reader = new FileReader();
    reader.onloadend = () => {
      const url = reader.result.split(",")[1];
      setPhotos((prev) => [...prev, url]);
    };
    reader.readAsDataURL(f);
    alert("photos selected");
  }

  function handlechange(event) {
    const f = event.target.files[0];
    if (!f) return;
    setFileSize(f.size / (1024 * 1024));
    if (f && f.name.endsWith(".zip")) {
      const reader = new FileReader();
      reader.onloadend = () => setFile(reader.result.split(",")[1]);
      reader.readAsDataURL(f);
      setFileName(event.target.value.replace("C:\\fakepath\\", ""));
      alert("file uploaded");
    } else {
      alert("please select a valid .zip file");
    }
  }

  const dropToEvent = (files) => ({
    target: {
      files,
      value: files && files[0] ? `C:\\fakepath\\${files[0].name}` : "",
    },
  });

  const handleDrop = (kind) => (event) => {
    event.preventDefault();
    setDragOver(null);
    const files = event.dataTransfer?.files;
    if (!files || files.length === 0) return;
    if (kind === "zip") handlechange(dropToEvent(files));
    else if (kind === "video") handleVideoChange(dropToEvent(files));
    else if (kind === "photo") handlePhotoChange(dropToEvent(files));
  };

  const dragProps = (kind) => ({
    onDragOver: (e) => { e.preventDefault(); setDragOver(kind); },
    onDragLeave: () => setDragOver((d) => (d === kind ? null : d)),
    onDrop: handleDrop(kind),
  });

  const handlePlagiarism = async () => {
    if (description.length === 0) {
      setPlagiarismValue(0);
      setPlagiarismErrorMessage("Please enter a description first");
      return;
    }
    setPlagiarismValue(2);
    setPlagiarismErrorMessage("Running Plagiarism Test Please Wait");
    try {
      const response = await axios.post(`${BACKEND_URL}/en/checkPlagiarism`, { textToCheck: description });
      const score = response.data;
      if (score < 30) {
        setPlagiarismValue(3);
        setPlagiarismErrorMessage("No Plagiarised Content Found");
      } else {
        setPlagiarismValue(1);
        setPlagiarismErrorMessage("Plagiarised Content Found");
      }
    } catch (error) {
      setPlagiarismValue(0);
      setPlagiarismErrorMessage("Plagiarism check failed, please retry");
    }
  };

  async function saveDetails() {
    try {
      if (fileSize + videoSize + profilePhotoSize + photosSize > 4) {
        alert("size exceeded");
      } else if (plagiarismValue === 0) {
        alert("Please run Plagiarism Check");
      } else if (plagiarismValue === 2) {
        alert("Checking Plagiarism Wait");
      } else if (plagiarismValue === 1) {
        alert("Your Description is Plagiarised. It cannot be Submitted");
      } else if (videoname.length === 0) {
        alert("video required!");
      } else if (languages.length === 0) {
        alert("languages required");
      } else if (domain.length === 0) {
        alert("Domain required");
      } else if (teams.length === 0) {
        alert("Team members  required");
      } else if (pphotoname.length === 0) {
        alert("profile photo required");
      } else {
        setSubmitting(true);
        await axios
          .post(`${BACKEND_URL}/en/uploadDetails`, {
            videoname, photoname, filename, video, photos, file, title, description, profilePhoto, languages, domain, teams,
          })
          .then((response) => {
            setDisplay(2);
            if (response.data.message === "Project details saved successfully") setDisplay(1);
          })
          .catch(() => alert("File size too large"))
          .finally(() => setSubmitting(false));
      }
    } catch (error) {
      alert("File size too large");
      setSubmitting(false);
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault();
    saveDetails();
  };

  const totalSize = fileSize + videoSize + profilePhotoSize + photosSize;
  const checklist = [
    { label: "Project title", done: title.trim().length > 0 },
    { label: "Domain selected", done: domain.length > 0 },
    { label: "Description written", done: description.trim().length > 0 },
    { label: "Plagiarism check passed", done: plagiarismValue === 3 },
    { label: "Cover photo added", done: pphotoname.length > 0 },
    { label: "Source .zip added", done: filename.length > 0 },
    { label: "Demo video added", done: videoname.length > 0 },
    { label: "Languages added", done: languages.length > 0 },
    { label: "Team members added", done: teams.length > 0 },
    { label: "Total size under 4 MB", done: totalSize > 0 && totalSize <= 4 },
  ];
  const doneCount = checklist.filter((c) => c.done).length;
  const progress = Math.round((doneCount / checklist.length) * 100);

  return (
    <div className="min-h-screen bg-muted/30">
      <Header takedata={CategoryData} />
      {display === 2 && <Uploadpending />}
      {display === 1 && <Uploadsuccess />}
      {display === 0 && (
        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
          <PageHeader
            eyebrow="New project"
            title="Upload project"
            description="Three quick steps. Run the plagiarism check before submitting."
          />
          <form onSubmit={handleSubmit}>
            <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
              <div className="min-w-0 space-y-5">
                <Card className="card-lift">
                  <CardHeader className="flex flex-row items-center gap-3 space-y-0">
                    <StepBadge n="1" />
                    <div>
                      <CardTitle className="font-display text-base">Basic info</CardTitle>
                      <CardDescription>Title, domain, cover and description</CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-1.5">
                      <Label htmlFor="profilePic">Project cover photo</Label>
                      <Input id="profilePic" type="file" accept="image/*" onChange={handleProfilePhoto} />
                      {pphotoname && (
                        <p className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <Check className="h-3.5 w-3.5 text-green-600" /> {pphotoname}
                        </p>
                      )}
                    </div>
                    <div className="grid gap-1.5">
                      <Label htmlFor="ptitle">Project title</Label>
                      <Input id="ptitle" type="text" placeholder="e.g. Smart Attendance System" onChange={(e) => setTitle(e.target.value)} required />
                    </div>
                    <div className="grid gap-1.5">
                      <Label>Project domain</Label>
                      <Select value={domain} onValueChange={setDomain}>
                        <SelectTrigger><SelectValue placeholder="Select domain" /></SelectTrigger>
                        <SelectContent>
                          {DOMAINS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-1.5">
                      <Label htmlFor="description">Description</Label>
                      <Textarea id="description" rows={5} placeholder="Describe what the project does, how it works, and what you built..." onChange={(e) => setDescription(e.target.value)} required />
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button type="button" variant="outline" size="sm" onClick={handlePlagiarism} disabled={plagiarismValue === 2} className="rounded-full">
                        {plagiarismValue === 2 ? <Spinner /> : <ShieldCheck className="h-4 w-4" />}
                        {plagiarismValue === 2 ? "Checking..." : "Run Plagiarism Test"}
                      </Button>
                      {plagiarismValue === 2 && (
                        <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                          <Spinner /> {plagiarismErrorMessage}
                        </span>
                      )}
                    </div>
                    {plagiarismValue === 3 && (
                      <Alert variant="success">
                        <AlertTitle>Original content</AlertTitle>
                        <AlertDescription>{plagiarismErrorMessage}. You can submit this project.</AlertDescription>
                      </Alert>
                    )}
                    {plagiarismValue === 1 && (
                      <Alert variant="destructive">
                        <AlertTitle className="inline-flex items-center gap-1.5">
                          <ShieldAlert className="h-4 w-4" /> Plagiarised content found
                        </AlertTitle>
                        <AlertDescription>Please rewrite the description in your own words and re-run the check.</AlertDescription>
                      </Alert>
                    )}
                    {plagiarismValue === 0 && plagiarismErrorMessage && (
                      <Alert>
                        <AlertTitle className="inline-flex items-center gap-1.5">
                          <Info className="h-4 w-4" /> Plagiarism check needed
                        </AlertTitle>
                        <AlertDescription>{plagiarismErrorMessage}</AlertDescription>
                      </Alert>
                    )}
                  </CardContent>
                </Card>

                <Card className="card-lift">
                  <CardHeader className="flex flex-row items-center gap-3 space-y-0">
                    <StepBadge n="2" />
                    <div>
                      <CardTitle className="font-display text-base">Code &amp; media</CardTitle>
                      <CardDescription>Source zip, demo video and extra photos</CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div
                      {...dragProps("zip")}
                      className={cn(
                        "rounded-xl border-2 border-dashed bg-muted/30 p-5 transition-colors",
                        dragOver === "zip" ? "border-primary bg-primary/5" : "border-border"
                      )}
                    >
                      <div className="grid gap-2">
                        <Label htmlFor="file-upload" className="inline-flex cursor-pointer items-center gap-1.5 font-medium">
                          <FileArchive className="h-4 w-4 text-primary" /> Source code (.zip) — drop files here or browse
                        </Label>
                        <Input id="file-upload" type="file" accept=".zip" onChange={handlechange} />
                        {filename
                          ? <p className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Check className="h-3.5 w-3.5 text-green-600" /> {filename}</p>
                          : <p className="text-xs text-muted-foreground">Drag a .zip here, or click to browse</p>}
                      </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div
                        {...dragProps("video")}
                        className={cn(
                          "rounded-xl border-2 border-dashed bg-muted/30 p-4 transition-colors",
                          dragOver === "video" ? "border-primary bg-primary/5" : "border-border"
                        )}
                      >
                        <div className="grid gap-2">
                          <Label htmlFor="video-upload" className="inline-flex cursor-pointer items-center gap-1.5 font-medium">
                            <Video className="h-4 w-4 text-primary" /> Demo video
                          </Label>
                          <Input id="video-upload" type="file" accept="video/*" onChange={handleVideoChange} />
                          {videoname
                            ? <p className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Check className="h-3.5 w-3.5 text-green-600" /> {videoname}</p>
                            : <p className="text-xs text-muted-foreground">Drop a video or browse</p>}
                        </div>
                      </div>
                      <div
                        {...dragProps("photo")}
                        className={cn(
                          "rounded-xl border-2 border-dashed bg-muted/30 p-4 transition-colors",
                          dragOver === "photo" ? "border-primary bg-primary/5" : "border-border"
                        )}
                      >
                        <div className="grid gap-2">
                          <Label htmlFor="photo-upload" className="inline-flex cursor-pointer items-center gap-1.5 font-medium">
                            <ImagePlus className="h-4 w-4 text-primary" /> Extra photos ({photos.length})
                          </Label>
                          <Input id="photo-upload" type="file" accept="image/*" onChange={handlePhotoChange} />
                          <p className="text-xs text-muted-foreground">
                            {photos.length > 0 ? `${photos.length} photo(s) attached` : "Drop images or browse"}
                          </p>
                        </div>
                      </div>
                    </div>
                    {totalSize > 0 && (
                      <Alert variant={totalSize > 4 ? "destructive" : "default"}>
                        <AlertTitle>Total upload size: {totalSize.toFixed(2)} MB / 4 MB</AlertTitle>
                        <AlertDescription>Keep the combined size of zip + video + cover photo under 4 MB.</AlertDescription>
                      </Alert>
                    )}
                  </CardContent>
                </Card>

                <Card className="card-lift">
                  <CardHeader className="flex flex-row items-center gap-3 space-y-0">
                    <StepBadge n="3" />
                    <div>
                      <CardTitle className="font-display text-base">Team &amp; contributors</CardTitle>
                      <CardDescription>Languages used and team members</CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-1.5">
                      <Label htmlFor="searchInput">Languages used</Label>
                      <Input id="searchInput" placeholder="Start typing, e.g. Python..." value={inputValue} onChange={handleInputChange} />
                      {languages.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {languages.map((lang, i) => (
                            <Badge key={i} variant="secondary" className="gap-1 py-1">
                              {lang}
                              <button type="button" onClick={() => removeLanguage(i)} aria-label={`Remove ${lang}`} className="rounded-full hover:text-destructive"><X className="h-3 w-3" /></button>
                            </Badge>
                          ))}
                        </div>
                      )}
                      {suggestions2.length > 0 && (
                        <div className="rounded-xl border bg-popover p-1.5 shadow-lg">
                          {suggestions2.map((s) => (
                            <button key={s} type="button" onClick={() => handleKeyDown(s)} className="block w-full rounded-lg px-2.5 py-1.5 text-left text-sm hover:bg-accent">{s}</button>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="grid gap-1.5">
                      <Label htmlFor="searchGroupmem">Team members</Label>
                      <Input id="searchGroupmem" placeholder="Search teammates by name..." value={teamInputValue} onChange={handleTeamInputChange} />
                      {teams.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {teams.map((m, i) => (
                            <Badge key={i} variant="outline" className="gap-1 py-1">
                              <UserRound className="h-3 w-3" /> {m.student_name || m}
                              <button type="button" onClick={() => removeTeamMember(i)} aria-label="Remove member" className="rounded-full hover:text-destructive"><X className="h-3 w-3" /></button>
                            </Badge>
                          ))}
                        </div>
                      )}
                      {suggestions3.length > 0 && (
                        <div className="rounded-xl border bg-popover p-1.5 shadow-lg">
                          {suggestions3.map((s) => (
                            <button key={s._id || s.student_name} type="button" onClick={() => handleTeamKeyDown(s)} className="block w-full rounded-lg px-2.5 py-1.5 text-left text-sm hover:bg-accent">{s.student_name}</button>
                          ))}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Button type="submit" size="lg" className="w-full rounded-full shadow-lg shadow-indigo-600/25 sm:w-auto lg:hidden" disabled={submitting}>
                  {submitting ? <><Spinner /> Uploading...</> : <><CloudUpload className="h-4 w-4" /> Submit project</>}
                </Button>
              </div>

              <aside className="lg:sticky lg:top-24">
                <Card className="card-lift overflow-hidden">
                  <div className="bg-brand-gradient px-5 pb-4 pt-5 text-white">
                    <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-white/70">
                      <ListChecks className="h-3.5 w-3.5" /> Submission checklist
                    </p>
                    <p className="font-display mt-1 text-2xl font-bold">{progress}%</p>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/25">
                      <div
                        className="h-full rounded-full bg-white transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <p className="mt-1.5 text-xs text-white/80">{doneCount} of {checklist.length} complete</p>
                  </div>
                  <CardContent className="space-y-2.5 pt-4">
                    {checklist.map((item) => (
                      <div key={item.label} className="flex items-center gap-2 text-sm">
                        {item.done
                          ? <Check className="h-4 w-4 shrink-0 text-green-600" />
                          : <CircleDashed className="h-4 w-4 shrink-0 text-muted-foreground" />}
                        <span className={item.done ? "" : "text-muted-foreground"}>{item.label}</span>
                      </div>
                    ))}
                    <div className="flex items-center gap-1.5 rounded-lg bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
                      <Files className="h-3.5 w-3.5 shrink-0" />
                      Combined size: {totalSize.toFixed(2)} MB / 4 MB
                    </div>
                    <Button type="submit" className="w-full rounded-full shadow-lg shadow-indigo-600/25" size="lg" disabled={submitting}>
                      {submitting ? <><Spinner /> Uploading...</> : <><Upload className="h-4 w-4" /> Submit project</>}
                    </Button>
                    <p className="text-center text-xs text-muted-foreground">
                      Plagiarism check must pass before submit.
                    </p>
                  </CardContent>
                </Card>
              </aside>
            </div>
          </form>

          <Dialog open={showSuccess} onOpenChange={setShowSuccess}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Upload complete</DialogTitle>
                <DialogDescription>Your project has been uploaded successfully.</DialogDescription>
              </DialogHeader>
            </DialogContent>
          </Dialog>
        </main>
      )}
    </div>
  );
}
