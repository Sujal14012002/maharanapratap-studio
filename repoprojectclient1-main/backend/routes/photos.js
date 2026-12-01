const express = require("express");
const path = require("path");
const fs = require("fs");
const router = express.Router();

const cloudinary = require("../config/cloudinary");
const Photo = require("../models/Photo");
const { uploadPhoto } = require("../middleware/upload");
const { requireAdmin } = require("../middleware/auth");
const { discardUpload } = require("../utils/cleanup");

const legacyDir = path.join(__dirname, "../uploads");

// Removes a photo's file from wherever it lives (Cloudinary or old local disk)
const removeStoredFile = async (photo) => {
  if (photo.cloudinaryId) {
    await cloudinary.uploader.destroy(photo.cloudinaryId).catch(() => {});
  } else if (photo.filename) {
    const filePath = path.join(legacyDir, path.basename(photo.filename));
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }
};

// GET /api/photos?category=Wedding   (public)
router.get("/", async (req, res) => {
  try {
    const { category } = req.query;
    const filter = category && category !== "All" ? { category } : {};
    const photos = await Photo.find(filter).sort({ order: 1, createdAt: -1 });
    res.json({ success: true, data: photos });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/photos/categories   (public)
router.get("/categories", async (req, res) => {
  try {
    const categories = await Photo.distinct("category");
    res.json({ success: true, data: categories });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/photos   (admin only)
router.post("/", requireAdmin, uploadPhoto.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "Image file is required" });
    }

    const { title, category, description, featured, order } = req.body;
    if (!title || !category) {
      await discardUpload(req.file);
      return res
        .status(400)
        .json({ success: false, message: "Title and category are required" });
    }

    const photo = await Photo.create({
      title,
      category,
      description,
      featured: featured === "true" || featured === true,
      order: order ? Number(order) || 0 : 0,
      imageUrl: req.file.path,
      cloudinaryId: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size,
      mimetype: req.file.mimetype,
    });

    res.status(201).json({ success: true, data: photo });
  } catch (err) {
    await discardUpload(req.file);
    console.error("Photo upload error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/photos/:id   (admin only)
router.put("/:id", requireAdmin, uploadPhoto.single("image"), async (req, res) => {
  try {
    const photo = await Photo.findById(req.params.id);
    if (!photo) {
      await discardUpload(req.file);
      return res.status(404).json({ success: false, message: "Photo not found" });
    }

    const { title, category, description, featured, order } = req.body;
    if (title !== undefined) photo.title = title;
    if (category !== undefined) photo.category = category;
    if (description !== undefined) photo.description = description;
    if (featured !== undefined) photo.featured = featured === "true" || featured === true;
    if (order !== undefined) photo.order = Number(order) || 0;

    if (req.file) {
      await removeStoredFile(photo);
      photo.imageUrl = req.file.path;
      photo.cloudinaryId = req.file.filename;
      photo.filename = "";
      photo.originalName = req.file.originalname;
      photo.size = req.file.size;
      photo.mimetype = req.file.mimetype;
    }

    await photo.save();
    res.json({ success: true, data: photo });
  } catch (err) {
    await discardUpload(req.file);
    console.error("Photo update error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/photos/:id   (admin only)
router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    const photo = await Photo.findById(req.params.id);
    if (!photo) return res.status(404).json({ success: false, message: "Photo not found" });

    await removeStoredFile(photo);
    await photo.deleteOne();
    res.json({ success: true, message: "Photo deleted" });
  } catch (err) {
    console.error("Delete photo error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
