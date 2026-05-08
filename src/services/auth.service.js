import {
  findUserByEmail,
  findUserById,
  createUser,
  userExists,
  updateUserAvatar
} from '../queries/auth.query.js';
import { generateToken } from '../utils/generateToken.js';
import { HTTP_STATUS, MESSAGES } from '../utils/constants.js';
import cloudinary from '../config/cloudinary.js';

/**
 * Register new user
 * @param {object} userData - User registration data
 * @returns {Promise<object>} User and token
 */
export const registerUser = async (userData) => {
  // Check if user already exists
  const exists = await userExists(userData.email);
  
  if (exists) {
    const error = new Error(MESSAGES.USER_EXISTS);
    error.statusCode = HTTP_STATUS.CONFLICT;
    throw error;
  }

  // Normalize role to uppercase before saving
  if (userData.role) {
    userData.role = userData.role.toUpperCase();
  }

  // Create user
  const user = await createUser(userData);

  // Generate token
  const token = generateToken(user._id);

  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar ?? { url: null, publicId: null }
    },
    token
  };
};

/**
 * Login user
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<object>} User and token
 */
export const loginUser = async (email, password) => {
  // Find user by email
  const user = await findUserByEmail(email);

  if (!user) {
    const error = new Error(MESSAGES.INVALID_CREDENTIALS);
    error.statusCode = HTTP_STATUS.UNAUTHORIZED;
    throw error;
  }

  // Check password
  const isPasswordValid = await user.comparePassword(password);

  if (!isPasswordValid) {
    const error = new Error(MESSAGES.INVALID_CREDENTIALS);
    error.statusCode = HTTP_STATUS.UNAUTHORIZED;
    throw error;
  }

  // Generate token
  const token = generateToken(user._id);

  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar ?? { url: null, publicId: null }
    },
    token
  };
};

/**
 * Get current user profile
 * @param {string} userId - User ID
 * @returns {Promise<object>} User profile
 */
export const getCurrentUser = async (userId) => {
  const user = await findUserById(userId);

  if (!user) {
    const error = new Error(MESSAGES.UNAUTHORIZED);
    error.statusCode = HTTP_STATUS.UNAUTHORIZED;
    throw error;
  }

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
    createdAt: user.createdAt
  };
};

/**
 * Upload / update user profile photo
 * Deletes old Cloudinary image before saving new one
 * @param {string} userId - User ID
 * @param {object} file - Multer file object (from Cloudinary storage)
 * @returns {Promise<object>} Updated user profile
 */
export const uploadProfilePhoto = async (userId, file) => {
  const user = await findUserById(userId);

  if (!user) {
    const error = new Error(MESSAGES.UNAUTHORIZED);
    error.statusCode = HTTP_STATUS.UNAUTHORIZED;
    throw error;
  }

  // Delete old avatar from Cloudinary if it exists
  if (user.avatar?.publicId) {
    await cloudinary.uploader.destroy(user.avatar.publicId);
  }

  // multer-storage-cloudinary v4+ uses: file.path = URL, file.filename = public_id
  // multer-storage-cloudinary v3  uses: file.secure_url, file.public_id
  const avatarUrl = file.path || file.secure_url;
  const avatarPublicId = file.filename || file.public_id;

  if (!avatarUrl) {
    const error = new Error('Image upload failed — no URL returned from Cloudinary');
    error.statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR;
    throw error;
  }

  const updatedUser = await updateUserAvatar(userId, {
    url: avatarUrl,
    publicId: avatarPublicId
  });

  return {
    id: updatedUser._id,
    name: updatedUser.name,
    email: updatedUser.email,
    role: updatedUser.role,
    avatar: updatedUser.avatar
  };
};
