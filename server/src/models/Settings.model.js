const mongoose = require("mongoose");

const settingsSchema = new mongoose.Schema({

  autoCloseDays: {
    type: Number,
    default: 7
  },

  maxTasksPerUser: {
    type: Number,
    default: 3
  },

  enableReviews: {
    type: Boolean,
    default: true
  },

  emailAlerts: Boolean,
  systemAlerts: Boolean,
  pushNotifications: Boolean,

  maintenanceMode: Boolean,
  requireTechnicianVerification: Boolean

}, { timestamps: true });

module.exports = mongoose.model("Settings", settingsSchema);