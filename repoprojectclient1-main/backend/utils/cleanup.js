const cloudinary = require("../config/cloudinary");

// If validation fails AFTER multer already pushed the file to Cloudinary,
// delete it so we don't leave orphan files behind.
const discardUpload = async (file, resourceType = "image") => {
  if (!file || !file.filename) return;
  try {
    await cloudinary.uploader.destroy(file.filename, { resource_type: resourceType });
  } catch (err) {
    /* ignore */
  }
};

module.exports = { discardUpload };
