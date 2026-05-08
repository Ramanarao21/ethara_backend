import { HTTP_STATUS } from './constants.js';

export const successResponse = (res, statusCode = HTTP_STATUS.OK, message, data = null) => {
  const response = {
    success: true,
    message
  };

  if (data !== null) {
    response.data = data;
  }

  return res.status(statusCode).json(response);
};

export const errorResponse = (res, statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR, message) => {
  return res.status(statusCode).json({
    success: false,
    message
  });
};
