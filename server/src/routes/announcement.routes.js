const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/auth.middleware"); // ✅ FIXED
const roleCheck = require("../middleware/role.middleware");

const {
  createAnnouncement,
  getAnnouncements,
} = require("../controllers/announcement.controller");

/* ================= CREATE ANNOUNCEMENT ================= */
router.post(
  "/",
  protect,
  roleCheck("admin"),
  createAnnouncement
);

/* ================= GET ANNOUNCEMENTS ================= */
router.get("/", protect, getAnnouncements);

module.exports = router;