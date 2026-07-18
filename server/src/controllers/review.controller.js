const Review = require('../models/Review.model');
const Task = require('../models/Task.model');
const User = require('../models/User.model');

// CREATE REVIEW
exports.createReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;

    const task = await Task.findById(req.params.taskId);

    if (!task || task.status !== 'Completed') {
      return res.status(400).json({ message: 'Task not completed yet' });
    }

    const review = await Review.create({
      task: task._id,
      reviewer: req.user._id,
      volunteer: task.assignedTo,
      rating,
      comment
    });

    // Update volunteer rating (average)
    const reviews = await Review.find({ volunteer: task.assignedTo });

    const avgRating =
      reviews.reduce((acc, item) => acc + item.rating, 0) / reviews.length;

    await User.findByIdAndUpdate(task.assignedTo, {
      rating: avgRating.toFixed(1)
    });

    res.status(201).json({
      message: 'Review submitted successfully',
      review
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
