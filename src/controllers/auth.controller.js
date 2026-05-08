import { registerUser, loginUser, getCurrentUser, uploadProfilePhoto } from '../services/auth.service.js';
import { successResponse } from '../utils/responseHandler.js';
import { HTTP_STATUS, MESSAGES } from '../utils/constants.js';

export const signup = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    const result = await registerUser({ name, email, password, role });

    successResponse(
      res,
      HTTP_STATUS.CREATED,
      MESSAGES.SIGNUP_SUCCESS,
      result
    );
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const result = await loginUser(email, password);

    successResponse(
      res,
      HTTP_STATUS.OK,
      MESSAGES.LOGIN_SUCCESS,
      result
    );
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const user = await getCurrentUser(req.user._id);

    successResponse(
      res,
      HTTP_STATUS.OK,
      'User profile retrieved successfully',
      user
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/auth/avatar
 * @desc    Upload or update profile photo
 * @access  Private (any logged-in user)
 */
export const updateAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'No image file provided'
      });
    }

    // Log what multer-storage-cloudinary actually gives us
    console.log('Uploaded file object:', req.file);

    const result = await uploadProfilePhoto(req.user._id, req.file);

    successResponse(
      res,
      HTTP_STATUS.OK,
      'Profile photo updated successfully',
      result
    );
  } catch (error) {
    next(error);
  }
};
