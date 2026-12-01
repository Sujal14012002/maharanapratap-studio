const mongoose = require("mongoose");

const photoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: "" },
    imageUrl: { type: String, required: true },

    // New uploads go to Cloudinary
    cloudinaryId: { type: String, default: "" },

    // Legacy fields (older photos stored on local disk)
    filename: { type: String, default: "" },
    originalName: { type: String },
    size: { type: Number },
    mimetype: { type: String },

    featured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Photo", photoSchema);
