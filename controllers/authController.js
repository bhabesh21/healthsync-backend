const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const { sendOtpEmail } = require("../config/mailer");

const normalizeEmail = (value) => String(value || "").trim().toLowerCase();

const signToken = (userId, role) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not set");
  return jwt.sign({ id: userId, role }, secret, { expiresIn: "7d" });
};           

const publicUser = (u) => ({
  id: String(u._id),
  name: u.name,
  email: u.email,
  role: u.role,
  isVerified: Boolean(u.isVerified),
});                                       

const generateOtp = () =>
  String(Math.floor(100000 + Math.random() * 900000)); 
 
/* ================= REGISTER ================= */
exports.register = async (req, res) => { 
  try {      
    const { name, email, password, confirmPassword } = req.body || {};
           
    const trimmedName = String(name || "").trim();
    const normalizedEmail = normalizeEmail(email);
    const pwd = String(password || "");
    const cpwd = String(confirmPassword || "");

    if (!trimmedName) {
      return res.status(400).json({ status: "error", message: "Name is required" });
    }
    if (!normalizedEmail) {
      return res.status(400).json({ status: "error", message: "Email is required" });   
    }
    if (!pwd) {
      return res.status(400).json({ status: "error", message: "Password is required" });     
    } 
    if (pwd.length < 6) {
      return res.status(400).json({
        status: "error",
        message: "Password must be at least 6 characters",
      });
    }
    if (pwd !== cpwd) {
      return res.status(400).json({
        status: "error",
        message: "Passwords do not match",
      });
    }

    const existing = await User.findOne({ email: normalizedEmail });

    // ✅ UPDATED LOGIC (IMPORTANT)
    if (existing) {
      if (existing.isVerified) {
        return res.status(409).json({
          status: "error",
          message: "User already registered. Please login",
        });
      } else {
        return res.status(400).json({
          status: "error",
          message: "User already registered. Please verify OTP",
        });
      }
    }

    const passwordHash = await bcrypt.hash(pwd, 10);
    const otp = generateOtp();
    const otpHash = await bcrypt.hash(otp, 10);
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

    const user = await User.create({
      name: trimmedName,
      email: normalizedEmail,
      passwordHash,
      isVerified: false,
      otpHash,
      otpExpiresAt,
    });

    // email (console only)
    try {
      await sendOtpEmail({
        to: user.email,
        name: user.name,
        otp,
      });
    } catch (err) {
      console.error("Email error:", err.message);
    }

    // ✅ FINAL RESPONSE
    res.status(201).json({
      status: "success",
      message: "Registration successful. Please verify OTP",
    });

  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({
        status: "error",
        message: "Email already exists",
      });
    }

    console.error("register failed", error);
    res.status(500).json({
      status: "error",
      message: "Internal server error",
    });
  }
};

/* ================= LOGIN ================= */
exports.login = async (req, res) => { 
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

    if (user.role === "patient" && !user.isVerified) {
      return res.status(403).json({
        status: "error",
        message: "Please verify OTP before logging in",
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
        user: publicUser(user),
      },
    });
  } catch (error) {
    console.error("login failed", error);
    res.status(500).json({
      status: "error",
      message: "Internal server error",
    });
  }
};

/* ================= VERIFY OTP ================= */
exports.verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body || {};
    const normalizedEmail = normalizeEmail(email);
    const code = String(otp || "").trim();

    if (!normalizedEmail || !code) {
      return res.status(400).json({
        status: "error",
        message: "Email and OTP are required",
      });
    }

    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(404).json({
        status: "error",
        message: "User not found",
      });
    }

    if (user.isVerified) {
      return res.json({
        status: "success",
        message: "Already verified. Please login",
      });
    }

    if (!user.otpHash || !user.otpExpiresAt) {
      return res.status(400).json({
        status: "error",
        message: "OTP not requested",
      });
    }

    if (new Date(user.otpExpiresAt).getTime() < Date.now()) {
      return res.status(400).json({
        status: "error",
        message: "OTP expired",
      });
    }

    const ok = await bcrypt.compare(code, user.otpHash);

    if (!ok) {
      return res.status(400).json({
        status: "error",
        message: "Invalid OTP",
      });
    }

    user.isVerified = true;
    user.otpHash = null;
    user.otpExpiresAt = null;

    await user.save();

    res.json({
      status: "success",
      message: "OTP verified successfully. Please login",
    });
  } catch (error) {
    console.error("verifyOtp failed", error);
    res.status(500).json({
      status: "error",
      message: "Internal server error",
    });
  }
};

/* ================= RESEND OTP ================= */
exports.resendOtp = async (req, res) => {
  try {
    const { email } = req.body || {};
    const normalizedEmail = normalizeEmail(email);

    if (!normalizedEmail) {
      return res.status(400).json({
        status: "error",
        message: "Email is required",
      });
    }

    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(404).json({
        status: "error",
        message: "User not found",
      });
    }

    if (user.isVerified) {
      return res.json({
        status: "success",
        message: "Already verified. Please login",
      });
    }

    const otp = generateOtp();

    user.otpHash = await bcrypt.hash(otp, 10);
    user.otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await user.save();

    try {
      await sendOtpEmail({
        to: user.email,
        name: user.name,
        otp,
      });
    } catch (err) {
      console.error("Email error:", err.message);
    }

    res.json({
      status: "success",
      message: "OTP sent successfully",
    });
  } catch (error) {
    console.error("resendOtp failed", error);
    res.status(500).json({
      status: "error",
      message: "Internal server error",
    });
  }
};