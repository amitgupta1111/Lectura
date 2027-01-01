const mongoose = require('mongoose');

const lectureSchema = new mongoose.Schema(
  {
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: [true, 'Course is required'],
    },
    instructorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Instructor is required'],
    },
    batchName: {
      type: String,
      trim: true,
      default: 'Batch 1',
    },
    topic: {
      type: String,
      trim: true,
      default: '',
    },
    date: {
      type: Date,
      required: [true, 'Lecture date is required'],
    },
  },
  { timestamps: true }
);

// Enforces that an instructor cannot be assigned multiple lectures on the same date,
// even under simultaneous assignment requests.
lectureSchema.index(
  {
    instructorId: 1,
    date: 1,
  },
  {
    unique: true,
  }
);

module.exports = mongoose.model('Lecture', lectureSchema);
