const cron = require("node-cron");
const Task = require("../models/Task.model");
const Settings = require("../models/Settings.model");

cron.schedule("0 0 * * *", async () => { // mai chahu to ese apne auoto close task ka days bdha ghta skta hu
  try {

    console.log("⏰ Running auto-close job...");

    const settings = await Settings.findOne();

    if (!settings || !settings.autoCloseDays) return;

    const days = settings.autoCloseDays;

    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);

    const result = await Task.updateMany(
      {
        status: "Open",
        createdAt: { $lt: cutoff }
      },
      {
        status: "Cancelled",
        cancellationReason: "Auto closed after deadline"
      }
    );

    console.log("✅ Auto closed tasks:", result.modifiedCount);

  } catch (err) {
    console.log("❌ AUTO CLOSE ERROR:", err);
  }
});