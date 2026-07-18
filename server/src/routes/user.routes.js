const { updateTechnicianProfile } = require("../controllers/user.controller");
const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");

const { protect } = require("../middleware/auth.middleware");
const Task = require("../models/Task.model");
const User = require("../models/User.model");

/* ================= PROFILE ================= */

router.get("/profile", protect, (req, res) => {
  res.json({
    message: "Profile accessed successfully",
    user: req.user,
  });
});

/* ================= UPDATE PROFILE ================= */


router.put("/profile", protect, async (req, res) => {
  try {
    const { name, phone, bio, profileImage } = req.body;

    const user = await User.findById(req.user._id);

    if (!user)
      return res.status(404).json({ message: "User not found" });

    if (name !== undefined) user.name = name;

    if (phone !== undefined && phone !== "") {
  user.phone = phone;
}

    if (bio !== undefined) user.bio = bio;

    if (profileImage !== undefined) {
      user.profileImage = profileImage;
    }

    await user.save();

    res.json({
      message: "Profile updated successfully",
      user,
    });

  } catch (error) {
    console.error("PROFILE ERROR:", error);
    res.status(500).json({ message: error.message });
  }
});

/* ================= UPDATE ADDRESS ================= */

router.put("/address", protect, async (req, res) => {
  try {
    const { defaultAddress, city, state, pincode } = req.body;

    const user = await User.findById(req.user._id);

    if (!user)
      return res.status(404).json({ message: "User not found" });

    // 🔥 THIS IS THE FIX
    if (!user.address) user.address = {};

    user.address.defaultAddress = defaultAddress || "";
    user.address.city = city || "";
    user.address.state = state || "";
    user.address.pincode = pincode || "";

    await user.save();

    res.json({ message: "Address updated successfully", user });
  } catch (error) {
    console.error("ADDRESS ERROR:", error); // 🔥 ADD THIS
    res.status(500).json({ message: error.message });
  }
});

/* ================= UPDATE NOTIFICATIONS ================= */

router.put("/notifications", protect, async (req, res) => {
  try {
    const { taskUpdates, promotions, sms } = req.body;

    const user = await User.findById(req.user._id);

    if (typeof taskUpdates === "boolean")
      user.notifications.taskUpdates = taskUpdates;

    if (typeof promotions === "boolean")
      user.notifications.promotions = promotions;

    if (typeof sms === "boolean")
      user.notifications.sms = sms;

    await user.save();

    res.json({ message: "Notification settings updated", user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/* ================= CHANGE PASSWORD ================= */

router.put("/change-password", protect, async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id);

    if (!user.password)
      return res.status(400).json({ message: "Password login not enabled" });

    const isMatch = await bcrypt.compare(oldPassword, user.password);

    if (!isMatch)
      return res.status(400).json({ message: "Old password incorrect" });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    user.lastPasswordChange = new Date();

    await user.save();

    res.json({ message: "Password changed successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/* ================= DELETE ACCOUNT (SOFT DELETE) ================= */

router.delete("/delete", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    user.isDeleted = true;
    await user.save();

    res.json({ message: "Account deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/* ================= UPDATE ROLE / SKILLS / VERIFY ================= */

router.put("/update-role/:id", protect, async (req, res) => {
  try {
    const { role, skills, isVerified } = req.body;

    const user = await User.findById(req.params.id);

    if (!user)
      return res.status(404).json({ message: "User not found" });

    if (role) user.role = role;

    if (Array.isArray(skills)) {
      user.skills = skills.map((s) => s.toLowerCase());
    }

    if (typeof isVerified === "boolean") {
      user.isVerified = isVerified;
    }

    await user.save();

    res.json({
      message: "User updated successfully",
      user,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/* ================= GET MY TASKS ================= */

router.get("/my-tasks", protect, async (req, res) => {
  try {
    const tasks = await Task.find({
      postedBy: req.user._id,
    }).sort({ createdAt: -1 });

    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

/* ================= GET SINGLE TASK ================= */

router.get("/task/:id", protect, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate("postedBy", "name")
      .populate("assignedTo", "name");

    if (!task)
      return res.status(404).json({ message: "Task not found" });

    const isOwner =
      task.postedBy._id.toString() === req.user._id.toString();

    const isAssigned =
      task.assignedTo &&
      task.assignedTo._id.toString() === req.user._id.toString();

    if (!isOwner && !isAssigned) {
      return res.status(403).json({ message: "Access denied" });
    }

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/* ================= UPDATE LIVE LOCATION ================= */

router.put("/update-location", protect, async (req, res) => {
  try {

    const { liveLocation, availability } = req.body;

    const user = await User.findById(req.user._id);

    if (!user)
      return res.status(404).json({ message: "User not found" });

    if (
  liveLocation &&
  liveLocation.coordinates &&
  liveLocation.coordinates.length === 2
) {
  user.liveLocation = liveLocation;
}

    if (availability) {
      user.availability = availability;
    }

    await user.save();

    res.json({
      message: "Location updated successfully",
      user
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
/* ================= TECHNICIAN PROFILE UPDATE ================= */

router.put(
  "/technician-profile",
  protect,
  updateTechnicianProfile
);

module.exports = router;