const express = require("express");
const jwt = require("jsonwebtoken");
const rateLimit = require("express-rate-limit");
const { requireAdmin, safeEqual } = require("../middleware/auth");

const router = express.Router();

// Max 10 login attempts per 15 minutes per IP (brute-force protection)
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Please try again after 15 minutes.",
  },
});

// POST /api/auth/login
router.post("/login", loginLimiter, (req, res) => {
  const { username, password } = req.body || {};

  if (!username || !password) {
    return res
      .status(400)
      .json({ success: false, message: "Username and password are required" });
  }

  const userOk = safeEqual(username, process.env.ADMIN_USERNAME);
  const passOk = safeEqual(password, process.env.ADMIN_PASSWORD);

  if (!userOk || !passOk) {
    return res
      .status(401)
      .json({ success: false, message: "Invalid username or password" });
  }

  const token = jwt.sign({ role: "admin", username }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "12h",
  });

  res.json({ success: true, token });
});

// GET /api/auth/me  -> lets the frontend check if its saved token is still valid
router.get("/me", requireAdmin, (req, res) => {
  res.json({ success: true, admin: { username: req.admin.username } });
});

module.exports = router;
