const Category = require("../models/Category.model");

// ================= CREATE CATEGORY (ADMIN) =================
exports.createCategory = async (req, res) => {
  try {
    const { name, icon } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Category name required" });
    }

    const category = await Category.create({
      name,
      icon,
    });

    res.status(201).json({
      message: "Category created successfully",
      category,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= GET ALL =================
exports.getCategories = async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({
      createdAt: -1,
    });

    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= UPDATE =================
exports.updateCategory = async (req, res) => {
  try {
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json({ message: "Updated successfully", category });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= DELETE (SOFT DELETE) =================
exports.deleteCategory = async (req, res) => {
  try {
    await Category.findByIdAndUpdate(req.params.id, {
      isActive: false,
    });

    res.json({ message: "Category deactivated" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};