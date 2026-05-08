import express from 'express';
import { signup, login, getMe, updateAvatar } from '../controllers/auth.controller.js';
import { signupValidation, loginValidation } from '../validations/auth.validation.js';
import { validate } from '../middleware/validate.middleware.js';
import { protect } from '../middleware/auth.middleware.js';
import { asyncHandler } from '../middleware/error.middleware.js';
import { uploadAvatar } from '../config/cloudinary.js';

const router = express.Router();

// Public routes
router.post('/signup', signupValidation, validate, asyncHandler(signup));
router.post('/login', loginValidation, validate, asyncHandler(login));

// Protected routes
router.get('/me', protect, asyncHandler(getMe));

// Upload / update profile photo — any logged-in user (admin or member)
router.patch(
  '/avatar',
  protect,
  uploadAvatar.single('avatar'), // field name must be "avatar" in form-data
  asyncHandler(updateAvatar)
);

export default router;
