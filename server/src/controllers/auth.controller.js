const nodemailer = require("nodemailer");
const User = require("../models/User.model");
const Notification = require("../models/Notification.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");


/* =======================================================
   REGISTER USER
======================================================= */
exports.registerUser = async (req, res) => {
  try {

    const {
      name,
      email,
      password,
      role,
      skills,
      experience,
      isVerified
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "All fields required",
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: "User already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    /* ✅ FINAL CREATE USER */
    const user = await User.create({

      name,
      email,
      password: hashedPassword,

      role: role || "user",

      /* Technician Data */
      skills: Array.isArray(skills) ? skills : [],

      experience: experience || 0,

      /* ⭐ IMPORTANT FIX ⭐ */
      isVerified:
        role === "technician"
          ? (isVerified ?? true)
          : false

    });


    /* 🔔 ADMIN NOTIFICATION */
    await Notification.create({
      title: "New User Registered",
      message: `${user.name} joined the platform`,
      type: "user",
    });


    if (global.io) {
      global.io.emit("newNotification");
      global.io.emit("dashboardUpdate");
    }


    const { password: _, ...safeUser } = user._doc;

    res.status(201).json({

      message: "User registered successfully",

      user: safeUser

    });

  } catch (error) {

    res.status(500).json({

      message: error.message

    });

  }
};



/* =======================================================
   LOGIN EMAIL PASSWORD
======================================================= */

exports.loginUser = async (req, res) => {

  try {

    const { email, password } = req.body;

    if (!email || !password) {

      return res.status(400).json({

        message: "Email & password required"

      });

    }

    const user = await User.findOne({ email });

if (!user) {
  return res.status(400).json({
    message: "Invalid credentials"
  });
}

/* 🔥 DELETE CHECK FIRST */
/* 🔥 FIRST DELETE CHECK */
if (user.isDeleted) {
  return res.status(403).json({
    type: "DELETED",
    message: "Your account has been deleted. Please contact support."
  });
}

if (user.isBlocked) {
  return res.status(403).json({
    type: "BLOCKED",
    message: user.blockReason
  });
}



    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {

      return res.status(400).json({

        message: "Invalid credentials"

      });

    }

    const token = jwt.sign(

      {
        id: user._id,
        role: user.role,
      },

      process.env.JWT_SECRET,

      {
        expiresIn: "7d",
      }

    );


    const {
      password: _,
      otp,
      otpExpires,
      ...safeUser

    } = user._doc;


    res.json({

      message: "Login successful",

      token,

      user: safeUser,

    });

  } catch (error) {

    res.status(500).json({

      message: error.message

    });

  }

};



/* =======================================================
   SEND OTP
======================================================= */

exports.sendOtp = async (req, res) => {

  try {

    const { phone } = req.body;

    if (!phone) {

      return res.status(400).json({

        message: "Phone number required"

      });

    }

    let user = await User.findOne({ phone });

    if (!user) {

      user = await User.create({

        name: "Mobile User",

        email: `${phone}@mobile.com`,

        phone,

        password: await bcrypt.hash(
          "mobile-login",
          10
        ),

      });

    }

    if (user.isBlocked) {

      return res.status(403).json({

        message: "Account is blocked"

      });

    }

    const otp = Math.floor(
      100000 + Math.random() * 900000
    ).toString();


    user.otp = await bcrypt.hash(otp, 10);

    user.otpExpires =
      Date.now() + 5 * 60 * 1000;


    await user.save();


    console.log("📲 OTP:", otp);


    res.json({

      message: "OTP sent successfully",

    });

  } catch (err) {

    res.status(500).json({

      message: err.message

    });

  }

};



/* =======================================================
   VERIFY OTP
======================================================= */

exports.verifyOtp = async (req, res) => {

  try {

    const { phone, otp } = req.body;

    if (!phone || !otp) {

      return res.status(400).json({

        message: "Phone & OTP required"

      });

    }

    const user = await User.findOne({

      phone,

    });

    if (!user || !user.otp) {

      return res.status(400).json({

        message: "Invalid request"

      });

    }

    if (user.otpExpires < Date.now()) {

      return res.status(400).json({

        message: "OTP expired"

      });

    }

    const isMatch = await bcrypt.compare(

      otp,

      user.otp

    );

    if (!isMatch) {

      return res.status(400).json({

        message: "Invalid OTP"

      });

    }

    user.otp = null;

    user.otpExpires = null;

    user.isVerified = true;

    await user.save();


    const token = jwt.sign(

      {

        id: user._id,

        role: user.role,

      },

      process.env.JWT_SECRET,

      {

        expiresIn: "7d",

      }

    );


    const {

      password,

      otp: _,

      otpExpires,

      ...safeUser

    } = user._doc;


    res.json({

      message: "Login successful",

      token,

      user: safeUser,

    });

  } catch (err) {

    res.status(500).json({

      message: err.message,

    });

  }

};
/* =======================================================
   FORGOT PASSWORD
======================================================= */

exports.forgotPassword = async (req, res) => {
  try {

    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: "Email required"
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    /* ⭐ TOKEN */
    const resetToken = Math.random()
      .toString(36)
      .substring(2, 15);

    user.resetToken = resetToken;
    user.resetTokenExpire = Date.now() + 15 * 60 * 1000;

    await user.save();

    /* ⭐ RESET LINK */
    const resetLink =
      `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

    /* ⭐ MAILER */
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    /* ⭐ EMAIL TEMPLATE */
    await transporter.sendMail({
      from: `"CommunityConnect" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Reset Your Password",
      html: `
        <h2>Password Reset</h2>
        <p>Click below to reset password:</p>
        <a href="${resetLink}" 
        style="padding:10px 20px;background:#4f46e5;color:white;text-decoration:none;border-radius:8px">
        Reset Password
        </a>
        <p>This link expires in 15 minutes.</p>
      `
    });

    res.json({
      message: "Reset link sent to email"
    });

  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};
/* =======================================================
   RESET PASSWORD
======================================================= */
exports.resetPassword = async (req, res) => {
  try {

    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({
        message: "Token & new password required"
      });
    }

    const user = await User.findOne({
      resetToken: token,
      resetTokenExpire: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({
        message: "Invalid or expired reset link"
      });
    }

    user.password = await bcrypt.hash(password, 10);
    user.resetToken = null;
    user.resetTokenExpire = null;

    await user.save();

    res.json({
      message: "Password reset successful"
    });

  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};