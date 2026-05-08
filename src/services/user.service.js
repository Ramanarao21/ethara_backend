import { findAllUsers, findUsersNotInProject } from '../queries/user.query.js';

/**
 * Get all users (used for general user listing)
 * @returns {Promise<Array>} Array of users
 */
export const getAllUsers = async () => {
  return await findAllUsers();
};

/**
 * Get users not yet in a specific project
 * Used for the "Add Member" modal dropdown
 * @param {string} projectId - Project ID
 * @returns {Promise<Array>} Array of users not in the project
 */
export const getUsersNotInProject = async (projectId) => {
  return await findUsersNotInProject(projectId);
};
