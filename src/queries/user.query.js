import User from '../models/User.js';
import ProjectMember from '../models/ProjectMember.js';

/**
 * Find all users (excluding passwords)
 * @returns {Promise<Array>} Array of users
 */
export const findAllUsers = async () => {
  return await User.find().select('-password').sort({ name: 1 });
};

/**
 * Find users NOT already in a specific project
 * Used for the "Add Member" dropdown — only shows users who can still be added
 * @param {string} projectId - Project ID
 * @returns {Promise<Array>} Array of users not in the project
 */
export const findUsersNotInProject = async (projectId) => {
  // Get all userIds already in this project
  const existingMembers = await ProjectMember.find({ projectId }).select('userId');
  const existingUserIds = existingMembers.map(m => m.userId);

  // Return users NOT in that list
  return await User.find({
    _id: { $nin: existingUserIds }
  })
    .select('-password')
    .sort({ name: 1 });
};
