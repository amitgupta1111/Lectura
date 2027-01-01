const Course = require('../models/Course');
const Lecture = require('../models/Lecture');
const User = require('../models/User');
const {
  isCloudinaryConfigured,
  uploadBufferToCloudinary,
  deleteFromCloudinary,
} = require('../config/cloudinary');
const { parseDateOnly, formatDateOnly } = require('../utils/dateUtils');

// @desc    Get all courses (with lecture counts)
// @route   GET /api/courses
// @access  Private (Admin)
const getCourses = async (req, res, next) => {
  try {
    const courses = await Course.find().sort({ createdAt: -1 }).lean();

    const lectureCounts = await Lecture.aggregate([
      {
        $group: {
          _id: '$courseId',
          count: { $sum: 1 },
        },
      },
    ]);

    const countMap = new Map(
      lectureCounts.map((item) => [String(item._id), item.count])
    );

    const enriched = courses.map((course) => ({
      ...course,
      lectureCount: countMap.get(String(course._id)) || 0,
    }));

    res.json({
      success: true,
      count: enriched.length,
      courses: enriched,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single course with its lectures
// @route   GET /api/courses/:id
// @access  Private (Admin)
const getCourseById = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id).lean();
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found.',
      });
    }

    const lectures = await Lecture.find({ courseId: course._id })
      .populate('instructorId', 'name email')
      .sort({ date: 1 })
      .lean();

    res.json({
      success: true,
      course,
      lectures: lectures.map((l) => ({
        ...l,
        date: formatDateOnly(l.date),
      })),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new course (optionally with initial lectures assigned to an instructor)
// @route   POST /api/courses
// @access  Private (Admin)
const createCourse = async (req, res, next) => {
  let uploadedImage = null;
  let createdCourse = null;

  try {
    const { name, level, description, initialLectures } = req.body;

    if (!name || !level || !description) {
      return res.status(400).json({
        success: false,
        message: 'Course name, level, and description are required.',
      });
    }

    // Parse & validate optional initial lectures before creating course / uploading image
    let parsedInitialLectures = [];
    if (initialLectures) {
      let rawList = initialLectures;
      if (typeof initialLectures === 'string') {
        try {
          rawList = JSON.parse(initialLectures);
        } catch {
          return res.status(400).json({
            success: false,
            message: 'Invalid initialLectures format. Expected a JSON array.',
          });
        }
      }

      if (!Array.isArray(rawList)) {
        return res.status(400).json({
          success: false,
          message: 'initialLectures must be an array.',
        });
      }

      const seenInBatch = new Set();
      for (let i = 0; i < rawList.length; i += 1) {
        const entry = rawList[i];
        if (!entry.instructorId || !entry.date) {
          return res.status(400).json({
            success: false,
            message: `Initial lecture #${i + 1} requires both instructorId and date.`,
          });
        }

        const parsedDate = parseDateOnly(entry.date);
        if (!parsedDate) {
          return res.status(400).json({
            success: false,
            message: `Invalid date format in initial lecture #${i + 1}. Use YYYY-MM-DD.`,
          });
        }

        const dateKey = formatDateOnly(parsedDate);
        const comboKey = `${entry.instructorId}:${dateKey}`;
        if (seenInBatch.has(comboKey)) {
          return res.status(409).json({
            success: false,
            message: `Duplicate schedule in request: The same instructor cannot be assigned twice on ${dateKey}.`,
          });
        }
        seenInBatch.add(comboKey);

        const instructor = await User.findOne({
          _id: entry.instructorId,
          role: 'instructor',
        });
        if (!instructor) {
          return res.status(404).json({
            success: false,
            message: `Instructor not found for initial lecture #${i + 1}.`,
          });
        }

        const conflict = await Lecture.findOne({
          instructorId: instructor._id,
          date: parsedDate,
        }).populate('courseId', 'name');

        if (conflict) {
          const courseName = conflict.courseId?.name || 'another course';
          return res.status(409).json({
            success: false,
            message: `Scheduling conflict: ${instructor.name} is already assigned to "${courseName}" on ${dateKey}.`,
          });
        }

        parsedInitialLectures.push({
          instructorId: instructor._id,
          batchName: entry.batchName?.trim() || `Batch ${i + 1}`,
          topic: entry.topic?.trim() || '',
          date: parsedDate,
        });
      }
    }

    // Upload image to Cloudinary if provided
    let imageUrl = '';
    let cloudinaryPublicId = '';

    if (req.file) {
      if (!isCloudinaryConfigured()) {
        return res.status(400).json({
          success: false,
          message:
            'Cloudinary is not configured yet. Please add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to backend/.env.',
        });
      }
      uploadedImage = await uploadBufferToCloudinary(req.file.buffer);
      imageUrl = uploadedImage.url;
      cloudinaryPublicId = uploadedImage.publicId;
    }

    createdCourse = await Course.create({
      name: name.trim(),
      level,
      description: description.trim(),
      imageUrl,
      cloudinaryPublicId,
      createdBy: req.user._id,
    });

    let createdLectures = [];
    if (parsedInitialLectures.length > 0) {
      const docs = parsedInitialLectures.map((l) => ({
        ...l,
        courseId: createdCourse._id,
      }));
      createdLectures = await Lecture.insertMany(docs, { ordered: true });
    }

    res.status(201).json({
      success: true,
      course: createdCourse,
      lecturesCreated: createdLectures.length,
    });
  } catch (error) {
    // Clean up if course/image was created before a concurrent conflict failed
    if (createdCourse) {
      await Lecture.deleteMany({ courseId: createdCourse._id }).catch(() => {});
      await Course.findByIdAndDelete(createdCourse._id).catch(() => {});
    }
    if (uploadedImage?.publicId) {
      await deleteFromCloudinary(uploadedImage.publicId);
    }
    next(error);
  }
};

// @desc    Update a course
// @route   PUT /api/courses/:id
// @access  Private (Admin)
const updateCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found.',
      });
    }

    const { name, level, description } = req.body;
    if (name !== undefined) course.name = name.trim();
    if (level !== undefined) course.level = level;
    if (description !== undefined) course.description = description.trim();

    if (req.file) {
      if (!isCloudinaryConfigured()) {
        return res.status(400).json({
          success: false,
          message:
            'Cloudinary is not configured yet. Please add Cloudinary keys to backend/.env.',
        });
      }
      const oldPublicId = course.cloudinaryPublicId;
      const uploaded = await uploadBufferToCloudinary(req.file.buffer);
      course.imageUrl = uploaded.url;
      course.cloudinaryPublicId = uploaded.publicId;
      if (oldPublicId) {
        await deleteFromCloudinary(oldPublicId);
      }
    }

    await course.save();

    res.json({
      success: true,
      course,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a course and its lectures
// @route   DELETE /api/courses/:id
// @access  Private (Admin)
const deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found.',
      });
    }

    await Lecture.deleteMany({ courseId: course._id });
    if (course.cloudinaryPublicId) {
      await deleteFromCloudinary(course.cloudinaryPublicId);
    }
    await course.deleteOne();

    res.json({
      success: true,
      message: 'Course and its scheduled lectures were deleted.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
};
