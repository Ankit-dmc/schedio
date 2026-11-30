const express = require("express");
const path = require("path");
require("dotenv").config();
const app = express();
const cors = require("cors");
const session = require("express-session");
const bodyParser = require("body-parser");
const approute = require("./route.js");
var MongoDBStore = require("connect-mongodb-session")(session);
const port = process.env.BACKEND_PORT || 3001;

const { SESSION_KEY, url, FRONTEND_URL } = require("./settings/env.js");

// Allowed browser origins (comma-separated FRONTEND_URL supports the split
// topology: e.g. "https://app.example.com,https://preview-*.vercel.app").
// Same-origin single-container deployments just set their own origin.
const allowedOrigins = String(FRONTEND_URL || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      const rejection = new Error("CORS origin not allowed");
      rejection.code = "CORS_ORIGIN_DENIED";
      return callback(rejection);
    },
    credentials: true,
  }),
);
if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "./build")));
}

app.use(bodyParser.json({ limit: "50mb" })); //limit limits the data which can be uploaded to server.js from frontend
const store = new MongoDBStore({
  uri: url,
  collection: "mySessions",
});
if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}
app.use(
  session({
    secret: SESSION_KEY,
    resave: false,
    saveUninitialized: false,
    rolling: true,
    store: store,
    cookie: {
      maxAge: 6 * 60 * 60 * 1000, //6 hours
      // Production may serve the SPA cross-origin (split topology), where
      // SameSite=strict cookies are never sent (login loop). None+Secure
      // works for both the single-container and split deployments over HTTPS.
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
    },
  }),
);

app.get("/", (req, res) => {
  if (process.env.NODE_ENV === "production") {
    res.sendFile(path.join(__dirname, "./build", "index.html"));
  } else {
    res.json({ status: "ok" });
  }
});

app.use("/en", approute); //routing to all functions

// Unknown API routes must not fall through to the SPA shell below: a 200
// index.html for a mistyped /en/* path looks like success to API clients and
// masks integration bugs. Anything under /en that reaches here is unmapped.
app.use("/en", (req, res) => {
  res.status(404).json({ error: "Unknown API route" });
});

//checks if session is expired
app.get("/checksessionexpiry", async (req, res) => {
  try {
    const loggedInEmail = req.session ? req.session.loggedInemail : undefined;
    if (loggedInEmail !== undefined) {
      res.json(1);
    } else {
      res.json(0);
    }
  } catch (error) {
    res.status(500).json({ error: "Failed to check session" });
  }
});

app.get(/.*/, function (req, res) {
  if (process.env.NODE_ENV === "production") {
    res.sendFile(path.resolve(__dirname, "./build", "index.html"));
  } else {
    res.status(404).send("This route does not exist");
  }
});

// Error-handling middleware (must be registered after all routes): converts
// CORS origin rejections into a clean 403 JSON response. Without this, the
// cors callback error falls through to Express's default handler, which
// returns a 500 HTML page and pollutes error monitoring. Anything else is
// passed through to the default handler untouched.
app.use((err, req, res, next) => {
  if (err && err.code === "CORS_ORIGIN_DENIED") {
    return res.status(403).json({ error: "Origin not allowed" });
  }
  return next(err);
});

if (require.main === module) {
  app.listen(port, function () {
    console.log(
      "server is running on Production:-",
      process.env.NODE_ENV == "production" ? "true" : "false",
    );
  });
}

module.exports = app;
