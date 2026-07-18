const express = require("express");
const router = express.Router();

const User = require("../models/User.model");
const Task = require("../models/Task.model");

const { protect } = require("../middleware/auth.middleware"); // ✅ FIXED
const roleCheck = require("../middleware/role.middleware");
const { getDashboardStats } = require("../controllers/admin.controller");
const {
  getSettings,
  updateSettings
} = require("../controllers/admin.controller");

/* ================= DASHBOARD ================= */
router.get(
  "/dashboard",
  protect,
  roleCheck("admin"),
  getDashboardStats
);
/* ================= SETTINGS ================= */
router.get(
  "/settings",
  protect,
  roleCheck("admin"),
  getSettings
);

router.put(
  "/settings",
  protect,
  roleCheck("admin"),
  updateSettings
);

/* ================= GET USERS ================= */
router.get(
  "/users",
  protect,
  roleCheck("admin"),
  async (req, res) => {
    try {

      const users = await User.find({ role: "technician" })
        .select("-password");

      const earnings = await Task.aggregate([
        {
          $match: { paymentStatus: "Released" }
        },
        {
          $group: {
            _id: "$assignedTo",
            totalEarnings: { $sum: "$technicianEarning" },
            completedJobs: { $sum: 1 }
          }
        }
      ]);

      const map = {};
      earnings.forEach(e => {
        map[e._id.toString()] = e;
      });

      const result = users.map(u => ({

  ...u.toObject(),

  // 💰 PERFORMANCE
  totalEarnings: map[u._id.toString()]?.totalEarnings || 0,
  completedJobs: map[u._id.toString()]?.completedJobs || 0,

  // 📍 ADDRESS FIX
  address: {
    defaultAddress: u.address?.defaultAddress || "",
    city: u.address?.city || "",
    state: u.address?.state || "",
    pincode: u.address?.pincode || ""
  },

  // 🛠 EXTRA FIELDS SAFE
  experience: u.experience || 0,
  availability: u.availability || "offline",
  serviceRadius: u.serviceRadius || 0,
  chargeType: u.chargeType || "-"

}));

      res.json({ users: result });

    } catch (error) {
      res.status(500).json({
        message: "Failed to fetch users"
      });
    }
  }
);

/* ================= GET CUSTOMERS ================= */
router.get(
  "/customers",
  protect,
  roleCheck("admin"),
  async (req, res) => {
    try {

      const users = await User.find({ role: "user" })
        .select("-password");

      const result = await Promise.all(
        users.map(async (u) => {

          // 🔥 ALL TASKS OF USER
          const tasks = await Task.find({ postedBy: u._id });
          // ⭐ LAST TASK ADDRESS FETCH
const lastTask = await Task.findOne({ postedBy: u._id })
  .sort({ createdAt: -1 });

let addressData = u.address;

// 👉 अगर user address empty है → task address use करो
if (!addressData || !addressData.defaultAddress) {
  addressData = lastTask?.addressDetails || {};
}

const finalTasks = [
  ...new Map(tasks.map(t => [t._id.toString(), t])).values()
];

// ✅ STATUS MATCH (MODEL KE ACCORDING)
const completedTasks = finalTasks.filter(
  t => t.status === "Completed"
).length;

const pendingTasks = finalTasks.filter(
  t => t.status === "Open"
).length;

const inProgressTasks = finalTasks.filter(
  t => t.status === "In Progress"
).length;

const cancelledTasks = finalTasks.filter(
  t => t.status === "Cancelled"
).length;

// 💰 TOTAL SPENT
const totalSpent = finalTasks
  .filter(t => t.paymentStatus === "Released")
  .reduce((sum, t) => sum + (t.amountPaid || 0), 0);

return {
  ...u.toObject(),

  createdTasks: finalTasks.length,
  completedTasks,
  pendingTasks,
  inProgressTasks,
  cancelledTasks,
  totalSpent,

  // ⭐ ADDRESS FIX
  address: {
    defaultAddress:
  addressData.defaultAddress ||
  addressData.houseNumber ||
  addressData.area ||   // ⭐ ADD THIS
  "",
    city: addressData.city || "",
    state: addressData.state || "",
    pincode: addressData.pincode || ""
  }
};
        })
      );

      res.json({ users: result });

    } catch (error) {
      res.status(500).json({
        message: "Failed to fetch customers"
      });
    }
  }
);

/* ================= DELETE USER ================= */
router.delete(
  "/users/:id",
  protect,
  roleCheck("admin"),
  async (req, res) => {
    try {
      const user = await User.findById(req.params.id);

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      if (user._id.toString() === req.user._id.toString()) {
        return res.status(400).json({
          message: "You cannot delete yourself",
        });
      }

      /* 🔥 SOFT DELETE */
      user.isDeleted = true;

      await user.save();

      res.json({ message: "User deleted successfully" });

    } catch (error) {
      res.status(500).json({ message: "Failed to delete user" });
    }
  }
);

/* ================= GET TASKS ================= */
router.get(
  "/tasks",
  protect,
  roleCheck("admin"),
  async (req, res) => {
    try {
      const { page = 1, limit = 10, search = "", status = "" } = req.query;

      const query = {
        title: { $regex: search, $options: "i" },
      };

      if (status) query.status = status;

      const tasks = await Task.find(query)
        .populate("postedBy", "name email")
        .populate("assignedTo", "name")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit));

      const total = await Task.countDocuments(query);

      res.json({
        tasks,
        total,
        page: Number(page),
        pages: Math.ceil(total / limit),
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch tasks" });
    }
  }
);

/* ================= DELETE TASK ================= */
router.delete(
  "/tasks/:id",
  protect,
  roleCheck("admin"),
  async (req, res) => {
    try {
      const task = await Task.findById(req.params.id);

      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }

      await task.deleteOne();

      if (global.io) {
        global.io.emit("dashboardUpdate");
      }

      res.json({ message: "Task deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete task" });
    }
  }
);

/* ================= ASSIGN TECHNICIAN ================= */
router.put(
  "/tasks/:id/assign",
  protect,
  roleCheck("admin"),
  async (req, res) => {
    try {
      const { technicianId } = req.body;

      const technician = await User.findById(technicianId);
      if (!technician || technician.role !== "technician") {
        return res.status(400).json({
          message: "Invalid technician",
        });
      }

      const task = await Task.findById(req.params.id);
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }

      task.assignedTo = technicianId;
      task.status = "accepted";

      task.history.push({
        status: "Technician Assigned",
        date: new Date(),
      });

      await task.save();

      if (global.io) {
        global.io.emit("dashboardUpdate");
      }

      res.json({
        message: "Technician assigned successfully",
        task,
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);
/* ================= REJECT TECHNICIAN ================= */
router.post(
  "/reject-technician",
  protect,
  roleCheck("admin"),
  async (req, res) => {
    try {

      const { technicianId, reason, comment } = req.body;

      const tech = await User.findById(technicianId);

      if (!tech)
        return res.status(404).json({ message: "Technician not found" });

      tech.requestStatus = "Rejected";
      tech.rejectReason = reason;
      tech.rejectComment = comment;

      await tech.save();

      res.json({
        message: "Technician rejected successfully"
      });

    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

/* ================= APPROVE TECHNICIAN ================= */
router.post(
  "/approve-technician",
  protect,
  roleCheck("admin"),
  async (req, res) => {
    try {

      const { technicianId } = req.body;

      const tech = await User.findById(technicianId);

      if (!tech)
        return res.status(404).json({ message: "Technician not found" });

      tech.requestStatus = "Approved";

      await tech.save();

      res.json({
        message: "Technician approved successfully"
      });

    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);
/* ================= BLOCK USER ================= */
router.put(
  "/block-user/:id",
  protect,
  roleCheck("admin"),
  async (req, res) => {
    try {

      const user = await User.findById(req.params.id);

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      user.isBlocked = true;
      user.blockReason = req.body.reason;

      await user.save();

      res.json({
        message: "User blocked successfully"
      });

    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

module.exports = router;