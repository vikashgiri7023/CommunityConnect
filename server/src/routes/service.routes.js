const express = require("express");
const router = express.Router();

const {
  createService,
  getServices,
  getServicesByCategory,
  updateService,
  deleteService,
} = require("../controllers/service.controller");

const { protect, adminOnly } = require("../middleware/auth.middleware");

// PUBLIC
router.get("/", getServices);
router.get("/category/:categoryId", getServicesByCategory);

// ADMIN ONLY
router.post("/", protect, adminOnly, createService);
router.put("/:id", protect, adminOnly, updateService);
router.delete("/:id", protect, adminOnly, deleteService);

module.exports = router;