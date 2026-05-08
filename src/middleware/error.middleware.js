import { errorResponse } from '../utils/responseHandler.js';
import { HTTP_STATUS } from '../utils/constants.js';

/**
 * Global error handling middleware
 * Catches all errors and returns standardized error response
 */
export const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // Multer file size error
  if (err.code === 'LIMIT_FILE_SIZE') {
    return errorResponse(res, HTTP_STATUS.BAD_REQUEST, 'File too large. Maximum size is 2MB');
  }

  // Multer unexpected field error
  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    return errorResponse(res, HTTP_STATUS.BAD_REQUEST, 'Unexpected file field. Use field name "avatar"');
  }

  // Multer general error (wrong file type etc.)
  if (err.name === 'MulterError') {
    return errorResponse(res, HTTP_STATUS.BAD_REQUEST, err.message);
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(e => e.message).join(', ');
    return errorResponse(res, HTTP_STATUS.BAD_REQUEST, message);
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern)[0];
    return errorResponse(res, HTTP_STATUS.CONFLICT, `${field} already exists`);
  }

  // Mongoose cast error (invalid ObjectId)
  if (err.name === 'CastError') {
    return errorResponse(res, HTTP_STATUS.BAD_REQUEST, 'Invalid ID format');
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return errorResponse(res, HTTP_STATUS.UNAUTHORIZED, 'Invalid token');
  }

  if (err.name === 'TokenExpiredError') {
    return errorResponse(res, HTTP_STATUS.UNAUTHORIZED, 'Token expired');
  }

  // Default error
  return errorResponse(
    res,
    err.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR,
    err.message || 'Internal server error'
  );
};

/**
 * Async handler wrapper to catch errors in async route handlers
 * Eliminates need for try-catch in every controller
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
