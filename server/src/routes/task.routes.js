const express = require("express");
const router = express.Router();

const {
  createTask,
  getAllTasks,
  getMatchingTasks,
  getMyTasks,
  getSingleTask,
  acceptTask,
  startTask,
  completeTask,
  createStripePaymentIntent,
  confirmStripePayment,
  rateTask,
  sendQuote,
  selectQuote,
  getTaskQuotes,
  updateLiveLocation,
  getTechnicianHistory   // ✅ ADD THIS
} = require("../controllers/task.controller");

const { protect, technicianOnly } = require("../middleware/auth.middleware");



/* CREATE */
router.post("/", protect, createTask);

/* GET ALL */
router.get("/", protect, getAllTasks);

/* MATCHING */
router.get("/matching", protect, technicianOnly, getMatchingTasks);
/* ⭐ TECHNICIAN SEND QUOTE */
router.post("/:id/quote", protect, technicianOnly, sendQuote);

/* ⭐ USER GET ALL QUOTES */
router.get("/:id/quotes", protect, getTaskQuotes);

/* ⭐ USER SELECT QUOTE */
router.post("/:id/select-quote", protect, selectQuote);

/* MY TASKS */
router.get("/my", protect, technicianOnly, getMyTasks);

/* ACCEPT */
router.put("/:id/accept", protect, technicianOnly, acceptTask);

/* START */
router.put("/:id/start", protect, technicianOnly, startTask);

/* COMPLETE */
router.put("/:id/complete", protect, technicianOnly, completeTask);

/* ⭐ RATE TASK (VERY IMPORTANT — BEFORE :id GET) */
router.post("/:id/rate", protect, rateTask);

/* PAYMENT */
router.post("/:id/create-payment-intent", protect, createStripePaymentIntent);
router.post("/confirm-payment", protect, confirmStripePayment);


/* ⭐ LIVE TECHNICIAN LOCATION UPDATE */
router.put("/:id/live-location", protect, technicianOnly, updateLiveLocation);

/* ⭐ HISTORY (ID se pehle hona chahiye) */

router.get("/technician/history", protect, technicianOnly, getTechnicianHistory);
/* SINGLE TASK */
router.get("/:id", protect, getSingleTask);



module.exports = router;