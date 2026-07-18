const User = require("../models/User.model");
const Task = require("../models/Task.model");
const Settings = require("../models/Settings.model");

/* ================= ADMIN DASHBOARD ================= */

exports.getDashboardStats = async (req, res) => {

try {

  /* ================= USERS ================= */

  const totalUsers = await User.countDocuments();

  const totalTechnicians = await User.countDocuments({
    role: "technician",
  });


  /* ================= SKILL BASED TECHNICIANS ================= */

  const electricians = await User.countDocuments({
    role: "technician",
    skills: { $in: ["electrician"] },
  });

  const plumbers = await User.countDocuments({
    role: "technician",
    skills: { $in: ["plumber"] },
  });


  /* ================= TASK STATS ================= */

  /* ================= TASK STATS ================= */

const totalTasks = await Task.countDocuments();

const completedTasks = await Task.countDocuments({
  paymentStatus: "Released"
});

/* ================= COMPLETION % ================= */

const completionRatio =
  totalTasks === 0
    ? 0
    : Number(
        ((completedTasks / totalTasks) * 100).toFixed(1)
      );


  /* ================= TASK PER CATEGORY (🔥 MAIN PART) ================= */

const allowedCategories = [
  "electrician",
  "plumber",
  "cleaning",
  "painting",
  "carpentry",
  "shifting",
  "gardening",
  "pest control",
  "event setup",
  "general helper"
];

const tasksPerCategory = await Task.aggregate([

  {
    $group: {
      _id: "$category",
      count: { $sum: 1 }
    }
  },

  {
    $sort: {
      count: -1
    }
  }

]);


  /* ================= LATEST TASKS ================= */

  const latestTasks = await Task.find()
    .populate("postedBy", "name")
    .sort({ createdAt: -1 })
    .limit(5);


  /* ================= RESPONSE ================= */

  res.json({

    stats: {

      totalUsers,

      totalTechnicians,

      electricians,

      plumbers,

      totalTasks,

      completedTasks,

      completionRatio,

    },

    charts: {

      tasksPerCategory,

    },

    tables: {

      latestTasks,

    },

  });

} catch (error) {

  console.error("Admin Dashboard Error :", error);

  res.status(500).json({

    message: "Dashboard Failed",

  });

}

};
/* ================= GET SETTINGS ================= */
exports.getSettings = async (req, res) => {
  try {

    let settings = await Settings.findOne();

    if (!settings) {
      settings = await Settings.create({
        autoCloseDays: 7,
        maxTasksPerUser: 3
      });
    }

    res.json(settings);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


/* ================= UPDATE SETTINGS ================= */
exports.updateSettings = async (req, res) => {
  try {

    const existing = await Settings.findOne();

    if (!existing) {
      const created = await Settings.create(req.body);
      return res.json(created);
    }

    const updated = await Settings.findByIdAndUpdate(
      existing._id,
      req.body,
      { new: true }
    );

    res.json(updated);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};