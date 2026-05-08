import User from '../models/User.js';

/**
 * Find user by email
 * @param {string} email - User email
 * @returns {Promise<User>} User document
 */
export const findUserByEmail = async (email) => {
  return await User.findOne({ email }).select('+password +avatar');
};

/**
 * Find user by ID
 * @param {string} userId - User ID
 * @returns {Promise<User>} User document
 */
export const findUserById = async (userId) => {
  return await User.findById(userId).select('-password');
};

/**
 * Create new user
 * @param {object} userData - User data
 * @returns {Promise<User>} Created user document
 */
export const createUser = async (userData) => {
  return await User.create(userData);
};

/**
 * Check if user exists by email
 * @param {string} email - User email
 * @returns {Promise<boolean>} True if user exists
 */
export const userExists = async (email) => {
  const user = await User.findOne({ email });
  return !!user;
};

/**
 * Update user avatar (url + publicId)
 * @param {string} userId - User ID
 * @param {object} avatar - { url, publicId }
 * @returns {Promise<User>} Updated user
 */
export const updateUserAvatar = async (userId, avatar) => {
  return await User.findByIdAndUpdate(
    userId,
    { avatar },
    { new: true }
  ).select('-password');
};
