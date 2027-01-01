const express = require('express');
const {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
} = require('../controllers/courseController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));

router.route('/').get(getCourses).post(upload.single('image'), createCourse);
router
  .route('/:id')
  .get(getCourseById)
  .put(upload.single('image'), updateCourse)
  .delete(deleteCourse);

module.exports = router;
