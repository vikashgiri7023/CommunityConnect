const mongoose = require("mongoose");

const Task = require("../models/Task.model");
const User = require("../models/User.model");

/* ================= DASHBOARD ================= */

const getDashboardStats = async (req, res) => {

  try {
    const technician = await User.findById(req.user._id)
  .select("-password -__v");

    const technicianId =
      new mongoose.Types.ObjectId(req.user._id);

    const totalAssigned =
      await Task.countDocuments({
        assignedTo: technicianId
      });

    const completedJobs =
      await Task.countDocuments({
        assignedTo: technicianId,
        status: { $in: ["Completed", "Payment Released"] }
      });

    const inProgress =
      await Task.countDocuments({
        assignedTo: technicianId,
        status: "In Progress"
      });

    const openJobs =
      await Task.countDocuments({
        status: "Open"
      });

    /* ===== Earnings ===== */

    const earningsData =
      await Task.aggregate([
        {
          $match: {
            assignedTo: technicianId,
            status: { $in: ["Completed", "Payment Released"] }
          }
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$technicianEarning" }
          }
        }
      ]);

    const totalEarnings =
      earningsData.length
        ? earningsData[0].total
        : 0;

    /* ===== Completion ===== */

    const completionRate =
      totalAssigned === 0
        ? 0
        : Number(
            ((completedJobs / totalAssigned) * 100)
              .toFixed(1)
          );

    res.json({
  user: technician,   // 🔥 THIS WAS MISSING
  totalAssigned,
  completedJobs,
  inProgress,
  openJobs,
  totalEarnings,
  completionRate
});

  } catch (err) {

    console.error(err);

    res.status(500).json({
      message: err.message
    });

  }

};


/* ================= EARNINGS ================= */

const getEarnings = async (req, res) => {

  try {

    const technicianId = req.user._id;

    const completedTasks = await Task.find({
  assignedTo: technicianId,
  status: { $in: ["Completed", "Payment Released"] }
})
.populate("postedBy", "name email")
.select(`
  title 
  technicianEarning 
  amountPaid 
  platformCommission 
  paymentStatus 
  paidAt 
  stripePaymentIntentId 
  createdAt 
  postedBy
`)
.sort({ createdAt: -1 });

    const total =
      completedTasks.reduce(
        (sum, t) =>
          sum + (t.technicianEarning || 0),
        0
      );

    res.json({
      totalEarnings: total,
      transactions: completedTasks
    });

  } catch (err) {

    res.status(500).json({
      message: err.message
    });

  }

};



/* ================= PERFORMANCE ================= */

const getPerformance = async (req, res) => {

  try {

    const technician =
      await User.findById(req.user._id);

    if (!technician) {
      return res.status(404).json({
        message: "Technician not found"
      });
    }

    res.json({
      rating: technician.rating || 0,
      totalReviews: technician.totalReviews || 0,
      completedJobs: technician.completedJobs || 0,
      experience: technician.experience || 0,
      acceptanceRate: technician.acceptanceRate || 0,
      completionRate: technician.completionRate || 0
    });

  } catch (err) {

    res.status(500).json({
      message: err.message
    });

  }

};


/* ================= REVIEWS ================= */

const getReviews = async (req, res) => {

  try {

    const reviews =
      await Task.find({
        assignedTo: req.user._id,
        isRated: true
      })
      .select("rating review createdAt")
      .sort({ createdAt: -1 });

    res.json(reviews);

  } catch (err) {

    res.status(500).json({
      message: err.message
    });

  }

};


/* ================= AVAILABILITY ================= */

const updateAvailability = async (req, res) => {

  try {

    const { availability } = req.body;

    const technician =
      await User.findById(req.user._id);

    if (!technician) {
      return res.status(404).json({
        message: "Technician not found"
      });
    }

    technician.availability = availability;
    await technician.save();

    res.json({
      message: "Availability updated"
    });

  } catch (err) {

    res.status(500).json({
      message: err.message
    });

  }

};


/* ================= LOCATION ================= */

const updateLocation = async (req, res) => {
  try {

    const { liveLocation } = req.body;

    if (!req.user || !req.user._id) {
      return res.status(401).json({
        message: "Unauthorized"
      });
    }

    const technician = await User.findById(req.user._id);

    if (!technician) {
      return res.status(404).json({
        message: "Technician not found"
      });
    }

    // ✅ VALIDATION
   if (
  liveLocation &&
  liveLocation.type === "Point" &&
  Array.isArray(liveLocation.coordinates) &&
  liveLocation.coordinates.length === 2 &&
  typeof liveLocation.coordinates[0] === "number" &&
  typeof liveLocation.coordinates[1] === "number" &&
  !isNaN(liveLocation.coordinates[0]) &&
  !isNaN(liveLocation.coordinates[1])
) {

      technician.liveLocation = liveLocation;

    } else {
      return res.status(400).json({
        message: "Invalid location format"
      });
    }

    await technician.save();

    res.json({
      message: "Location updated"
    });

  } catch (err) {
    console.error("🔥 ERROR:", err);
    res.status(500).json({
      message: err.message
    });
  }
};
const getActiveTask = async (req, res) => {
  try {

    const task = await Task.findOne({
      assignedTo: req.user._id,
      status: { $in: ["Accepted", "On The Way", "In Progress"] }
    });

    if (!task) {
      return res.status(404).json({
        message: "No active task"
      });
    }

    res.json({
      taskId: task._id,
      coordinates: task.coordinates
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


module.exports = {
  getDashboardStats,
  getEarnings,
  getPerformance,
  getReviews,
  updateAvailability,
  updateLocation,
  getActiveTask
};