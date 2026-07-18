const express = require("express");
const router = express.Router();
const multer = require("multer");

const Message = require("../models/Message.model");
const Task = require("../models/Task.model");
const { protect } = require("../middleware/auth.middleware");
const cloudinary = require("../config/cloudinary");

/* ================= MULTER ================= */
const upload = multer({
  storage: multer.memoryStorage(),
});

/* ================= PRIVATE ROOM GENERATOR ================= */
const getPrivateRoom = (task) => {
  return `chat_${task._id}_${task.postedBy}_${task.assignedTo}`;
};

/* =========================================================
   GET MESSAGES (PRIVATE CHAT ONLY)
========================================================= */
router.get("/:taskId", protect, async (req, res) => {
  try {

    const { taskId } = req.params;

    const task = await Task.findById(taskId);

    if (!task)
      return res.status(404).json({ message: "Task not found" });

    const isOwner =
      task.postedBy.toString() === req.user._id.toString();

    const isAssigned =
      task.assignedTo &&
      task.assignedTo.toString() === req.user._id.toString();

    /* ⭐ FINAL SECURITY */
    if (!isOwner && !isAssigned) {
      return res.status(403).json({
        message: "You are not part of this chat",
      });
    }

    const messages = await Message.find({ taskId })
      .populate("sender", "name")
      .sort({ createdAt: 1 });

    res.json(messages);

  } catch (error) {
    console.log("GET CHAT ERROR:", error);
    res.status(500).json({ message: error.message });
  }
});


/* =========================================================
   SEND MESSAGE (PRIVATE CHAT ONLY)
========================================================= */
router.post("/", protect, upload.single("image"), async (req, res) => {
  try {

    const { taskId, text } = req.body;

    const task = await Task.findById(taskId);

    if (!task)
      return res.status(404).json({ message: "Task not found" });

    const isOwner =
      task.postedBy.toString() === req.user._id.toString();

    const isAssigned =
      task.assignedTo &&
      task.assignedTo.toString() === req.user._id.toString();

    /* ⭐ FINAL SECURITY */
    if (!isOwner && !isAssigned) {
      return res.status(403).json({
        message: "You cannot send message",
      });
    }

    let imageUrl = null;

    if (req.file) {
      const uploadResult = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { resource_type: "image" },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );
        stream.end(req.file.buffer);
      });

      imageUrl = uploadResult.secure_url;
    }

    const message = await Message.create({
      taskId,
      sender: req.user._id,
      text: text || "",
      image: imageUrl,
      seen: false,
    });

    const populated = await message.populate("sender", "name");

    /* ⭐ FINAL PRIVATE ROOM EMIT */
    const room = getPrivateRoom(task);

    global.io.to(room).emit("newMessage", populated);

    res.json(populated);

  } catch (error) {
    console.log("SEND CHAT ERROR:", error);
    res.status(500).json({ message: error.message });
  }
});


/* =========================================================
   MARK AS SEEN
========================================================= */
router.put("/seen/:taskId", protect, async (req, res) => {
  try {

    const { taskId } = req.params;

    await Message.updateMany(
      {
        taskId,
        sender: { $ne: req.user._id },
        seen: false,
      },
      { seen: true }
    );

    const task = await Task.findById(taskId);

    const room = getPrivateRoom(task);

    global.io.to(room).emit("messagesSeen");

    res.json({ success: true });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;