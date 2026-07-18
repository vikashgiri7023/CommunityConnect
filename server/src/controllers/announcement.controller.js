const Announcement = require('../models/Announcement.model');

// CREATE ANNOUNCEMENT
exports.createAnnouncement = async (req, res) => {
  try {
    const { title, message } = req.body;

    const announcement = await Announcement.create({
      title,
      message,
      postedBy: req.user._id
    });

    res.status(201).json({
      message: 'Announcement created',
      announcement
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET ALL ANNOUNCEMENTS
exports.getAnnouncements = async (req, res) => {
  try {
    const announcements = await Announcement.find()
      .populate('postedBy', 'name')
      .sort({ createdAt: -1 });

    res.json(announcements);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
