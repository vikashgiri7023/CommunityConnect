const Notification = require("../models/Notification.model");

exports.sendNotification = async ({
  userId,
  title,
  message,
  type = "task",
  relatedId = null
}) => {
  try {

    const notification = await Notification.create({
      userId,
      title,
      message,
      type,
      relatedId
    });

    if (global.io) {
      global.io.emit("newNotification", notification);
    }

    return notification;

  } catch (err) {
    console.log("Notification error:", err.message);
  }
};