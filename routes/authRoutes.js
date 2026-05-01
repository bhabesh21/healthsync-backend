const express = require("express");
const router = express.Router();

// controllers import
const {
  register,
  login,
  verifyOtp,
  resendOtp,
} = require("../controllers/authController");

// ================= PATIENT AUTH ROUTES =================

// 👤 Register (with OTP send)
router.post("/register", register);

// 🔐 Login (after OTP verification)
router.post("/login", login);

// 📩 Verify OTP
router.post("/verify-otp", verifyOtp);

// 🔁 Resend OTP
router.post("/resend-otp", resendOtp);

module.exports = router;