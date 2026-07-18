
const express = require("express");
const router = express.Router();

const {
  protect,
  technicianOnly
} = require("../middleware/auth.middleware");

const {
  getDashboardStats,
  getEarnings,
  getPerformance,
  getReviews,
  updateAvailability,
  updateLocation,
  getActiveTask 
} = require("../controllers/technician.controller");


/* ================= DASHBOARD ================= */

router.get(
  "/dashboard",
  protect,
  technicianOnly,
  getDashboardStats
);


/* ================= EARNINGS ================= */

router.get(
  "/earnings",
  protect,
  technicianOnly,
  getEarnings
);


/* ================= PERFORMANCE ================= */

router.get(
  "/performance",
  protect,
  technicianOnly,
  getPerformance
);


/* ================= REVIEWS ================= */

router.get(
  "/reviews",
  protect,
  technicianOnly,
  getReviews
);


/* ================= AVAILABILITY ================= */

router.put(
  "/availability",
  protect,
  technicianOnly,
  updateAvailability
);


/* ================= LOCATION ================= */

router.put(
  "/location",
  protect,
  technicianOnly,
  updateLocation
);
router.get(
  "/active-task",
  protect,
  technicianOnly,
  getActiveTask
);

module.exports = router;