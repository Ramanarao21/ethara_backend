import { validationResult } from 'express-validator';
import { errorResponse } from '../utils/responseHandler.js';
import { HTTP_STATUS } from '../utils/constants.js';

/**
 * Middleware to validate request using express-validator
 * Checks for validation errors and returns formatted error response
 */
export const validate = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(err => err.msg);
    return errorResponse(
      res,
      HTTP_STATUS.BAD_REQUEST,
      errorMessages[0] // Return first error message
    );
  }
  
  next();
};
