const User = require('../models/User');
const Lecture = require('../models/Lecture');

// @desc    Get all instructors with lecture counts
// @route   GET /api/instructors
// @access  Private (Admin)
const getInstructors = async (req, res, next) => {
  try {
    const instructors = await User.find({ role: 'instructor' })
      .select('-password')
      .sort({ name: 1 })
      .lean();

    const lectureCounts = await Lecture.aggregate([
      {
        $group: {
          _id: '$instructorId',
          count: { $sum: 1 },
        },
      },
    ]);

    const countMap = new Map(
      lectureCounts.map((item) => [String(item._id), item.count])
    );

    const enriched = instructors.map((instructor) => ({
      ...instructor,
      lectureCount: countMap.get(String(instructor._id)) || 0,
    }));

    res.json({
      success: true,
      count: enriched.length,
      instructors: enriched,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new instructor (admin action)
// @route   POST /api/instructors
// @access  Private (Admin)
const createInstructor = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required.',
      });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    const instructor = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: 'instructor',
    });

    res.status(201).json({
      success: true,
      instructor: {
        _id: instructor._id,
        name: instructor.name,
        email: instructor.email,
        role: instructor.role,
        lectureCount: 0,
        createdAt: instructor.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an instructor (only if no lectures assigned, or cascade flag)
// @route   DELETE /api/instructors/:id
// @access  Private (Admin)
const deleteInstructor = async (req, res, next) => {
  try {
    const instructor = await User.findOne({
      _id: req.params.id,
      role: 'instructor',
    });

    if (!instructor) {
      return res.status(404).json({
        success: false,
        message: 'Instructor not found.',
      });
    }

    const assignedCount = await Lecture.countDocuments({
      instructorId: instructor._id,
    });

    if (assignedCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete instructor with ${assignedCount} scheduled lecture(s). Reassign or remove their lectures first.`,
      });
    }

    await instructor.deleteOne();

    res.json({
      success: true,
      message: 'Instructor deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getInstructors,
  createInstructor,
  deleteInstructor,
};
