const express = require('express');
const {
  getAllLectures,
  getMyLectures,
  createLecture,
  deleteLecture,
} = require('../controllers/lectureController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/my', protect, authorize('instructor'), getMyLectures);

router
  .route('/')
  .get(protect, authorize('admin'), getAllLectures)
  .post(protect, authorize('admin'), createLecture);

router.delete('/:id', protect, authorize('admin'), deleteLecture);

module.exports = router;
