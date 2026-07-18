const express = require("express");
const router = express.Router();

const protect = require("../middleware/auth.middleware");
const roleCheck = require("../middleware/role.middleware");
const Notification = require("../models/Notification.model");

/* ================= GET ALL NOTIFICATIONS ================= */
router.get(
  "/",
  protect,
  roleCheck("admin"),
  async (req, res) => {
    try {
      const notifications = await Notification.find()
        .sort({ createdAt: -1 });

      res.json(notifications);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

/* ================= MARK AS READ ================= */
router.put(
  "/read/:id",
  protect,
  roleCheck("admin"),
  async (req, res) => {
    try {
      await Notification.findByIdAndUpdate(req.params.id, {
        read: true,
      });

      res.json({ message: "Marked as read" });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

/* ================= MARK ALL AS READ ================= */
router.put(
  "/read-all",
  protect,
  roleCheck("admin"),
  async (req, res) => {
    try {
      await Notification.updateMany({}, { read: true });
      res.json({ message: "All marked as read" });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);
/* ================= GET UNREAD COUNT ================= */
router.get(
  "/unread-count",
  protect,
  roleCheck("admin"),
  async (req, res) => {
    try {
      const count = await Notification.countDocuments({
        read: false,
      });

      res.json({ count });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);


module.exports = router;
