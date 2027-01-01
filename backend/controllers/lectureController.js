const Lecture = require('../models/Lecture');
const Course = require('../models/Course');
const User = require('../models/User');
const { parseDateOnly, formatDateOnly } = require('../utils/dateUtils');

const serializeLecture = (lecture) => ({
  ...lecture,
  date: formatDateOnly(lecture.date),
});

// @desc    Get all scheduled lectures (Admin)
// @route   GET /api/lectures
// @access  Private (Admin)
const getAllLectures = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.courseId) filter.courseId = req.query.courseId;
    if (req.query.instructorId) filter.instructorId = req.query.instructorId;
    if (req.query.date) {
      const parsedDate = parseDateOnly(req.query.date);
      if (!parsedDate) {
        return res.status(400).json({
          success: false,
          message: 'Invalid date query parameter. Use YYYY-MM-DD.',
        });
      }
      filter.date = parsedDate;
    }

    const lectures = await Lecture.find(filter)
      .populate('courseId', 'name level imageUrl description')
      .populate('instructorId', 'name email')
      .sort({ date: 1, createdAt: -1 })
      .lean();

    res.json({
      success: true,
      count: lectures.length,
      lectures: lectures.map(serializeLecture),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get lectures assigned to the logged-in instructor
// @route   GET /api/lectures/my
// @access  Private (Instructor)
const getMyLectures = async (req, res, next) => {
  try {
    const lectures = await Lecture.find({ instructorId: req.user._id })
      .populate('courseId', 'name level imageUrl description')
      .sort({ date: 1 })
      .lean();

    res.json({
      success: true,
      count: lectures.length,
      lectures: lectures.map(serializeLecture),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Schedule a lecture (batch) for a course and assign to an instructor
// @route   POST /api/lectures
// @access  Private (Admin)
const createLecture = async (req, res, next) => {
  try {
    const { courseId, instructorId, date, batchName, topic } = req.body;

    if (!courseId || !instructorId || !date) {
      return res.status(400).json({
        success: false,
        message: 'Course, instructor, and lecture date are required.',
      });
    }

    const parsedDate = parseDateOnly(date);
    if (!parsedDate) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date format. Please use YYYY-MM-DD.',
      });
    }

    const [course, instructor] = await Promise.all([
      Course.findById(courseId),
      User.findOne({ _id: instructorId, role: 'instructor' }),
    ]);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Selected course not found.',
      });
    }

    if (!instructor) {
      return res.status(404).json({
        success: false,
        message: 'Selected instructor not found.',
      });
    }

    // Friendly pre-check (in addition to MongoDB compound unique index)
    const existing = await Lecture.findOne({
      instructorId: instructor._id,
      date: parsedDate,
    }).populate('courseId', 'name');

    if (existing) {
      const dateStr = formatDateOnly(parsedDate);
      const conflictCourse = existing.courseId?.name || 'another course';
      return res.status(409).json({
        success: false,
        message: `Scheduling conflict: ${instructor.name} is already assigned to "${conflictCourse}" on ${dateStr}. Please choose a different date or instructor.`,
      });
    }

    const lecture = await Lecture.create({
      courseId: course._id,
      instructorId: instructor._id,
      date: parsedDate,
      batchName: batchName?.trim() || 'Batch 1',
      topic: topic?.trim() || '',
    });

    const populated = await Lecture.findById(lecture._id)
      .populate('courseId', 'name level imageUrl description')
      .populate('instructorId', 'name email')
      .lean();

    res.status(201).json({
      success: true,
      lecture: serializeLecture(populated),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a scheduled lecture
// @route   DELETE /api/lectures/:id
// @access  Private (Admin)
const deleteLecture = async (req, res, next) => {
  try {
    const lecture = await Lecture.findById(req.params.id);
    if (!lecture) {
      return res.status(404).json({
        success: false,
        message: 'Lecture not found.',
      });
    }

    await lecture.deleteOne();

    res.json({
      success: true,
      message: 'Lecture removed from schedule.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllLectures,
  getMyLectures,
  createLecture,
  deleteLecture,
};
