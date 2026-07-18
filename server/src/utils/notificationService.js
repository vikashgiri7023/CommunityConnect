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

    /* ⭐ realtime socket push */
    if (global.io) {

  const receiverId =
    notification.userId?.toString();

  global.io.to(receiverId).emit(
    "newNotification",
    notification
  );

}

    return notification;

  } catch (error) {
    console.log("Notification Error:", error.message);
  }
};