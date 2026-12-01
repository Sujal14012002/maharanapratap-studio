const express = require("express");
const router = express.Router();
const cloudinary = require("../config/cloudinary");
const StudioInfo = require("../models/StudioInfo");
const multer = require("multer");
const { requireAdmin } = require("../middleware/auth");
const { discardUpload } = require("../utils/cleanup");
const { CloudinaryStorage } = require("multer-storage-cloudinary");

const storage = new CloudinaryStorage({
  cloudinary,
  params: async () => ({
    folder: "maharana-pratap-studio/branding",
    resource_type: "image",
  }),
});
const uploadBranding = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

// Only these fields can be edited through PUT /api/studio
const TEXT_FIELDS = [
  "studioName", "tagline", "heroHeadline", "heroSubheadline", "aboutTitle", "aboutContent",
  "address", "phone", "whatsapp", "email", "mapEmbedUrl",
  "instagram", "facebook", "youtube", "primaryColor", "accentColor",
];
const NUMBER_FIELDS = ["yearsOfExperience", "projectsCompleted", "happyClients"];

// GET /api/studio  -> returns the single settings doc, creating a default one if absent
router.get("/", async (req, res) => {
  try {
    let info = await StudioInfo.findOne();
    if (!info) {
      info = await StudioInfo.create({});
    }
    res.json({ success: true, data: info });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/studio  -> update text fields
router.put("/", requireAdmin, async (req, res) => {
  try {
    let info = await StudioInfo.findOne();
    if (!info) info = new StudioInfo();
    for (const key of TEXT_FIELDS) {
      if (req.body[key] !== undefined) info[key] = String(req.body[key]);
    }
    for (const key of NUMBER_FIELDS) {
      if (req.body[key] !== undefined) info[key] = Number(req.body[key]) || 0;
    }
    await info.save();
    res.json({ success: true, data: info });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/studio/logo  -> upload/replace logo image
router.put("/logo", requireAdmin, uploadBranding.single("logo"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: "Logo file is required" });
    let info = await StudioInfo.findOne();
    if (!info) info = new StudioInfo();
    if (info.logoCloudinaryId) await cloudinary.uploader.destroy(info.logoCloudinaryId).catch(() => {});
    info.logoUrl = req.file.path;
    info.logoCloudinaryId = req.file.filename;
    await info.save();
    res.json({ success: true, data: info });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/studio/hero-image
router.put("/hero-image", requireAdmin, uploadBranding.single("image"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: "Image file is required" });
    let info = await StudioInfo.findOne();
    if (!info) info = new StudioInfo();
    if (info.heroCloudinaryId) await cloudinary.uploader.destroy(info.heroCloudinaryId).catch(() => {});
    info.heroImageUrl = req.file.path;
    info.heroCloudinaryId = req.file.filename;
    await info.save();
    res.json({ success: true, data: info });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/studio/about-image
router.put("/about-image", requireAdmin, uploadBranding.single("image"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: "Image file is required" });
    let info = await StudioInfo.findOne();
    if (!info) info = new StudioInfo();
    if (info.aboutCloudinaryId) await cloudinary.uploader.destroy(info.aboutCloudinaryId).catch(() => {});
    info.aboutImageUrl = req.file.path;
    info.aboutCloudinaryId = req.file.filename;
    await info.save();
    res.json({ success: true, data: info });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
