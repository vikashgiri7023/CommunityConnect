const Service = require("../models/Service.model");

// ================= CREATE SERVICE (ADMIN) =================
exports.createService = async (req, res) => {
  try {
    const {
      name,
      description,
      image,
      category,
      basePrice,
      estimatedTime,
      weekendMultiplier,
      urgentCharge,
      eveningCharge,
    } = req.body;

    if (!name || !category || !basePrice) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const service = await Service.create({
      name,
      description,
      image,
      category,
      basePrice,
      estimatedTime,
      weekendMultiplier,
      urgentCharge,
      eveningCharge,
    });

    res.status(201).json({
      message: "Service created successfully",
      service,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= GET ALL SERVICES =================
exports.getServices = async (req, res) => {
  try {
    const services = await Service.find({ isActive: true })
      .populate("category", "name")
      .sort({ createdAt: -1 });

    res.json(services);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= GET SERVICES BY CATEGORY =================
exports.getServicesByCategory = async (req, res) => {
  try {
    const services = await Service.find({
      category: req.params.categoryId,
      isActive: true,
    }).populate("category", "name");

    res.json(services);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= UPDATE SERVICE =================
exports.updateService = async (req, res) => {
  try {
    const service = await Service.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json({ message: "Updated successfully", service });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= DELETE SERVICE =================
exports.deleteService = async (req, res) => {
  try {
    await Service.findByIdAndUpdate(req.params.id, {
      isActive: false,
    });

    res.json({ message: "Service deactivated" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};