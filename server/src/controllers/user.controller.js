const User = require("../models/User.model");

/* ================= UPDATE LOCATION ================= */
exports.updateLocation = async (req, res) => {
  try {

    const { liveLocation, availability } = req.body;

    const user = await User.findById(req.user._id);

    if (!user)
      return res.status(404).json({ message: "User not found" });

    // ✅ SAFE LOCATION CHECK
    if (
      liveLocation &&
      liveLocation.coordinates &&
      liveLocation.coordinates.length === 2
    ) {
      user.liveLocation = liveLocation;
    }

    if (availability !== undefined) {
      user.availability = availability;
    }

    await user.save();

    res.json({
      message: "Location updated successfully",
      user
    });

  } catch (error) {
    console.error("LOCATION ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};


/* ================= UPDATE TECHNICIAN PROFILE ================= */
exports.updateTechnicianProfile = async (req, res) => {
  try {
    const {
      skills,
      experience,
      availability,
      chargeType,
      serviceRadius,
      idType,
      idNumber,
      documents
    } = req.body;

    const user = await require("../models/User.model").findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    /* 🔥 UPDATE FIELDS */

    if (Array.isArray(skills)) {
      user.skills = skills.map(s => s.toLowerCase());
    }

    if (experience !== undefined) {
      user.experience = Number(experience) || 0;
    }

    if (availability) {
      user.availability = availability;
    }

    if (chargeType !== undefined) {
      user.chargeType = chargeType;
    }

    if (serviceRadius !== undefined && serviceRadius !== "") {
  user.serviceRadius = Number(serviceRadius);
}

    if (idType !== undefined) {
      user.idType = idType;
    }

    if (idNumber !== undefined) {
      user.idNumber = idNumber;
    }

    if (Array.isArray(documents)) {
      user.documents = documents;
    }

    await user.save();

    res.json({
      message: "Technician profile updated successfully",
      user
    });

  } catch (error) {
    console.error("TECH PROFILE ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};
/* ================= UPDATE BASIC PROFILE ================= */
exports.updateProfile = async (req, res) => {
  try {

    const { name, phone } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (name !== undefined) user.name = name;

    // 🔥 IMPORTANT FIX (empty phone crash fix)
    if (phone !== undefined) user.phone = phone;

    await user.save();

    res.json({
      message: "Profile updated",
      user
    });

  } catch (error) {
    console.error("PROFILE ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};