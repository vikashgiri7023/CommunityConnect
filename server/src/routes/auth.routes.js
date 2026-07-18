const express = require("express");
const router = express.Router();

const {
  registerUser,
  loginUser,
  sendOtp,
  verifyOtp,
  forgotPassword,      // ⭐ ADD
  resetPassword        // ⭐ ADD
} = require("../controllers/auth.controller");


/* ================= AUTH ================= */
router.post("/register", registerUser);
router.post("/login", loginUser);


/* 🔥 OTP ROUTES */
router.post("/send-otp", sendOtp);
router.post("/verify-otp", verifyOtp);


/* ⭐ FORGOT PASSWORD ROUTES */
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);


module.exports = router;