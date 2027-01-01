const notFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
};

const errorHandler = (err, req, res, next) => {
  console.error(err);

  // MongoDB duplicate key error (e.g., instructor double-booked on same date)
  if (err && err.code === 11000) {
    if (err.keyPattern && err.keyPattern.instructorId && err.keyPattern.date) {
      return res.status(409).json({
        success: false,
        message:
          'Scheduling conflict: This instructor is already assigned to another lecture on the selected date.',
      });
    }
    if (err.keyPattern && err.keyPattern.email) {
      return res.status(409).json({
        success: false,
        message: 'A user with this email already exists.',
      });
    }
    return res.status(409).json({
      success: false,
      message: 'Duplicate entry detected.',
    });
  }

  // Multer file size error
  if (err && err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      success: false,
      message: 'Image file is too large. Maximum allowed size is 5 MB.',
    });
  }

  // Mongoose invalid ObjectId
  if (err && err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid ID format for ${err.path}.`,
    });
  }

  // Mongoose validation error
  if (err && err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: messages.join(', '),
    });
  }

  const statusCode = err.statusCode || (res.statusCode >= 400 ? res.statusCode : 500);
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal server error',
  });
};

module.exports = { notFound, errorHandler };
