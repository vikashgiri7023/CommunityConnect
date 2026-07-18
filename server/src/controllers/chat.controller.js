const Chat = require("../models/Chat.model");
const Task = require("../models/Task.model");

/* =========================================================
   SEND MESSAGE (PRIVATE)
========================================================= */
exports.sendMessage = async (req, res) => {
  try {

    const { taskId, text } = req.body;

    const task = await Task.findById(taskId);

    if (!task)
      return res.status(404).json({ message: "Task not found" });

    /* ⭐ ONLY OWNER OR ASSIGNED TECHNICIAN */
    const isUser =
      task.postedBy.toString() === req.user._id.toString();

    const isTech =
      task.assignedTo &&
      task.assignedTo.toString() === req.user._id.toString();

    if (!isUser && !isTech)
      return res.status(403).json({ message: "Not allowed" });

    /* ⭐ PRIVATE RECEIVER */
    const receiver = isUser
      ? task.assignedTo
      : task.postedBy;

    const chat = await Chat.create({
      taskId,
      sender: req.user._id,
      receiver,
      text: text || "",
      image: req.file?.path || null,
      seen: false
    });

    const populated = await chat.populate(
      "sender",
      "name avatar"
    );

    /* ⭐⭐ REALTIME PRIVATE MESSAGE */
    if (global.io) {

      global.io
        .to(`chat_${taskId}`)
        .emit("newMessage", populated);

    }

    res.json(populated);

  } catch (err) {
    console.log("CHAT SEND ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};


/* =========================================================
   GET CHAT
========================================================= */
exports.getChat = async (req, res) => {
  try {

    const chats = await Chat.find({
      taskId: req.params.taskId
    })
      .populate("sender", "name avatar")
      .sort({ createdAt: 1 });

    res.json(chats);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


/* =========================================================
   MARK SEEN (PRIVATE)
========================================================= */
exports.markSeen = async (req, res) => {
  try {

    await Chat.updateMany(
      {
        taskId: req.params.taskId,
        receiver: req.user._id,
        seen: false
      },
      { seen: true }
    );

    /* ⭐ REALTIME SEEN UPDATE */
    if (global.io) {

      global.io
        .to(`chat_${req.params.taskId}`)
        .emit("messagesSeen", {
          taskId: req.params.taskId,
          user: req.user._id
        });

    }

    res.json({ message: "Seen updated" });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};