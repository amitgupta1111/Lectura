const express = require('express');
const {
  getInstructors,
  createInstructor,
  deleteInstructor,
} = require('../controllers/instructorController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));

router.route('/').get(getInstructors).post(createInstructor);
router.route('/:id').delete(deleteInstructor);

module.exports = router;
