const express = require("express");
const router = express.Router();
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const normalizeEmail = (value) => String(value || "").trim().toLowerCase();

const signToken = (userId, role) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not set");
  return jwt.sign({ id: userId, role }, secret, { expiresIn: "7d" });
};

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const normalizedEmail = normalizeEmail(email);
    const pwd = String(password || "");

    if (!normalizedEmail || !pwd) {
      return res.status(400).json({
        status: "error",
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(401).json({
        status: "error",
        message: "Invalid credentials",
      });
    }

    if (user.role !== "admin") {
      return res.status(403).json({
        status: "error",
        message: "Admin access only",
      });
    }

    const ok = await bcrypt.compare(pwd, user.passwordHash);

    if (!ok) {
      return res.status(401).json({
        status: "error",
        message: "Invalid credentials",
      });
    }

    const token = signToken(user._id, user.role);

    res.json({
      status: "success",
      message: "Login successful",
      data: {
        token,
        user: {
          id: String(user._id),
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
    });
  } catch (error) {
    console.error("admin login failed", error);
    res.status(500).json({
      status: "error",
      message: "Internal server error",
    });
  }
});

module.exports = router;