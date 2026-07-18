const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/auth.middleware");
const roleCheck = require("../middleware/role.middleware");

const {
  applyTechnician,
  getAllRequests,
  approveRequest,
  rejectRequest,
  getMyTechnicianStatus   // ⭐ ADD THIS
} = require("../controllers/TechnicianRequest.controller");

/* APPLY */

router.post("/apply", protect, applyTechnician);

/* ADMIN */
router.get("/all", protect, roleCheck("admin"), getAllRequests);
router.put("/approve/:id", protect, roleCheck("admin"), approveRequest);
router.put("/reject/:id", protect, roleCheck("admin"), rejectRequest);
router.get("/my-status", protect, getMyTechnicianStatus);
module.exports = router;