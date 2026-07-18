const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/auth.middleware");
const roleCheck = require("../middleware/role.middleware");
const AdminSettings = require("../models/AdminSettings.model");

/* =========================================================
   GET SETTINGS
========================================================= */
router.get(
  "/",
  protect,
  roleCheck("admin"),
  async (req, res) => {
    try {
      let settings = await AdminSettings.findOne();

      // If no settings exist, create default
      if (!settings) {
        settings = await AdminSettings.create({});
      }

      res.json(settings);
    } catch (error) {
      console.error("Settings Fetch Error:", error);
      res.status(500).json({ message: "Failed to fetch settings" });
    }
  }
);

/* =========================================================
   UPDATE SETTINGS
========================================================= */
router.put(
  "/",
  protect,
  roleCheck("admin"),
  async (req, res) => {
    try {
      let settings = await AdminSettings.findOne();

      if (!settings) {
        settings = await AdminSettings.create(req.body);
      } else {
        Object.assign(settings, req.body);
        await settings.save();
      }

      res.json({
        message: "Settings updated successfully",
        settings,
      });
    } catch (error) {
      console.error("Settings Update Error:", error);
      res.status(500).json({ message: "Failed to update settings" });
    }
  }
);

module.exports = router;