const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/auth.middleware"); // ✅ FIXED
const Review = require("../models/Review.model");
const Task = require("../models/Task.model");

/* ================= CREATE REVIEW ================= */
router.post("/create", protect, async (req, res) => {
  try {
    const { taskId, rating, comment } = req.body;

    let task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    if (task.status !== "completed") {  // ⚠️ lowercase
      return res.status(400).json({ message: "Task not completed yet" });
    }

    const review = await Review.create({
      task: taskId,
      reviewer: req.user._id,
      volunteer: task.assignedTo,
      rating,
      comment,
    });

    task.history.push({
      status: "Reviewed by User",
      date: new Date(),
    });

    await task.save();

    res.json({
      message: "Review submitted successfully",
      review,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;