import multer from 'multer';

/**
 * 404 handler for unmatched API routes.
 */
export const notFound = (req, res) => {
  res.status(404).json({
    success: false,
    data: null,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

/**
 * Centralized Express error handler.
 * Normalizes Mongoose, Multer, JWT, and custom errors into { success, data, message }.
 */
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || err.http_code || 500;
  let message = err.message || 'Internal server error';

  // Cloudinary SDK errors
  if (err.name === 'UnexpectedResponse' || (err.http_code && !err.statusCode)) {
    statusCode = 502;
    message = `Image upload service error (${err.http_code || 502}). Please check your Cloudinary API key permissions.`;
  }

  // Multer file upload errors (e.g. file too large)
  if (err instanceof multer.MulterError) {
    statusCode = 400;
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'Image size must be 5MB or less.';
    }
  }

  // Mongoose invalid ObjectId
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  // Mongoose duplicate key (e.g. email or username already taken)
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    message = `An account with that ${field} already exists.`;
  }

  // Mongoose schema validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    const firstError = Object.values(err.errors || {})[0];
    message = firstError?.message || 'Validation failed.';
  }

  if (process.env.NODE_ENV !== 'production' && statusCode >= 500) {
    console.error(err);
  }

  res.status(statusCode).json({
    success: false,
    data: null,
    message,
  });
};

