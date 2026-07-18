const mongoose = require("mongoose");

const settingsSchema = new mongoose.Schema(
  {
    autoCloseDays: { type: Number, default: 7 },
    allowMultipleVolunteers: { type: Boolean, default: false },
    enableReviews: { type: Boolean, default: true },
    emailAlerts: { type: Boolean, default: true },
    systemAlerts: { type: Boolean, default: true },

    // 🔥 NEW
    maxTasksPerUser: { type: Number, default: 5 },
    pushNotifications: { type: Boolean, default: true },
    maintenanceMode: { type: Boolean, default: false },
    requireTechnicianVerification: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("AdminSettings", settingsSchema);