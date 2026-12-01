const jwt = require("jsonwebtoken");
const crypto = require("crypto");

// Constant-time string comparison (hashes first so lengths always match)
const safeEqual = (a, b) => {
  const ha = crypto.createHash("sha256").update(String(a)).digest();
  const hb = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
};

// Protects any route: only a valid admin JWT may pass
const requireAdmin = (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ success: false, message: "Admin login required" });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (payload.role !== "admin") throw new Error("Not an admin token");
    req.admin = payload;
    next();
  } catch (err) {
    return res
      .status(401)
      .json({ success: false, message: "Session expired. Please login again." });
  }
};

module.exports = { requireAdmin, safeEqual };
