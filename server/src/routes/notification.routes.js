const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/auth.middleware");
const roleCheck = require("../middleware/role.middleware");
const Notification = require("../models/Notification.model");

/* ================= GET ADMIN NOTIFICATIONS ================= */
router.get("/", protect, roleCheck("admin"), async (req, res) => {
  try {
    const notifications = await Notification.find()
      .sort({ createdAt: -1 })
      .limit(10);

    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/* ================= MARK AS READ ================= */
router.put("/:id/read", protect, roleCheck("admin"), async (req, res) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, { read: true });

    res.json({ message: "Marked as read" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/* ================= USER NOTIFICATIONS ================= */
router.get("/user", protect, async (req, res) => {
  try {

    /* 🔧 FIX: user → userId */
    const notifications = await Notification.find({
      userId: req.user._id
    })
      .sort({ createdAt: -1 })
      .limit(10);

    res.json(notifications);

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }
});

module.exports = router;