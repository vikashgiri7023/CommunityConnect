const jwt = require("jsonwebtoken");
const User = require("../models/User.model");

/* ================= PROTECT ================= */
const protect = async (req, res, next) => {
  try {
    let token;

    /* GET TOKEN */
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    /* TOKEN NOT FOUND */
    if (!token) {
      return res.status(401).json({
        message: "No token provided",
      });
    }

    /* VERIFY TOKEN */
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    /* USER FETCH */
    const user = await User.findById(decoded.id)
      .select("-password");

    if (!user) {
      return res.status(401).json({
        message: "User not found",
      });
    }

    /* BLOCKED USER */
   /* 🔥 DELETE CHECK FIRST */
if (user.isDeleted) {
  return res.status(403).json({
    type: "DELETED",
    message: "Your account has been deleted. Please contact support.",
  });
}

/* 🔥 BLOCK CHECK */
if (user.isBlocked) {
  return res.status(403).json({
    type: "BLOCKED",
    message: user.blockReason || "Your account is blocked",
  });
}

    req.user = user;

    next();

  } catch (error) {

    console.error("Auth Error :", error.message);

    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
};


/* ================= ADMIN ONLY ================= */
const adminOnly = (req, res, next) => {

  if (!req.user || req.user.role !== "admin") {

    return res.status(403).json({
      message: "Admin access only",
    });

  }

  next();
};


/* ================= TECHNICIAN ONLY ================= */
const technicianOnly = (req, res, next) => {

  if (!req.user || req.user.role !== "technician") {

    return res.status(403).json({
      message: "Technician access only",
    });

  }

  /* VERIFY CHECK */
  if (!req.user.isVerified) {

    console.log(
      "❌ Technician blocked because not verified:",
      req.user.email
    );

    return res.status(403).json({
      message:
        "Technician not verified yet. Contact admin.",
    });

  }

  next();
};


/* ================= USER ONLY ================= */
const userOnly = (req, res, next) => {

  if (!req.user || req.user.role !== "user") {

    return res.status(403).json({
      message: "User access only",
    });

  }

  next();
};


module.exports = {
  protect,
  adminOnly,
  technicianOnly,
  userOnly,
};