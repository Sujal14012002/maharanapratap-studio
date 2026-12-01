require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");

const connectDB = require("./config/db");

const photoRoutes = require("./routes/photos");
const videoRoutes = require("./routes/videos");
const frameRoutes = require("./routes/frames");
const enquiryRoutes = require("./routes/enquiries");
const studioRoutes = require("./routes/studio");
const authRoutes = require("./routes/auth");

// ======================================================
// REQUIRED ENV CHECK (fail early with a clear message)
// ======================================================

const requiredEnv = ["MONGO_URI", "ADMIN_USERNAME", "ADMIN_PASSWORD", "JWT_SECRET"];
const missingEnv = requiredEnv.filter((k) => !process.env[k]);
if (missingEnv.length) {
  console.error(`[Config] Missing in .env: ${missingEnv.join(", ")}`);
  process.exit(1);
}

const app = express();

// needed so rate-limiting sees the real client IP behind Render/Railway/Nginx
app.set("trust proxy", 1);

// ======================================================
// DATABASE
// ======================================================

connectDB();

// ======================================================
// MIDDLEWARE
// ======================================================

const allowedOrigins = (process.env.CLIENT_ORIGIN || "")
  .split(",")
  .map((o) => o.trim().replace(/\/$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins.length ? allowedOrigins : true,
  })
);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// ======================================================
// SERVE UPLOADED FILES
// ======================================================

// Images stored inside:
// backend/uploads/

// They will be accessible like:
// http://localhost:5000/uploads/image-name.jpg

app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"))
);

// ======================================================
// HEALTH CHECK
// ======================================================

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Maharana Pratap Studio API is running",
  });
});

// ======================================================
// API ROUTES
// ======================================================

app.use("/api/auth", authRoutes);

app.use("/api/photos", photoRoutes);

app.use("/api/videos", videoRoutes);

app.use("/api/frames", frameRoutes);

app.use("/api/enquiries", enquiryRoutes);

app.use("/api/studio", studioRoutes);

// ======================================================
// 404 HANDLER
// ======================================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// ======================================================
// GLOBAL ERROR HANDLER
// ======================================================

app.use((err, req, res, next) => {
  // Upload problems (file too big, wrong type...) are the user's mistake, not a server crash
  if (err.name === "MulterError") {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "File is too large. Photos max 10MB, videos max 100MB."
        : err.message;
    return res.status(400).json({ success: false, message });
  }

  console.error("Server Error:", err.stack);

  res.status(500).json({
    success: false,
    message: "Internal server error",
    error: err.message,
  });
});

// ======================================================
// START SERVER
// ======================================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(
    `[Server] Maharana Pratap Studio API running on port ${PORT}`
  );
  console.log(
    `[Server] Uploaded files: http://localhost:${PORT}/uploads/`
  );
});