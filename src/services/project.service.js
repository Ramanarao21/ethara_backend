import {
  createProject,
  getUserProjects,
  getProjectById,
  deleteProject,
  addProjectMember,
  getProjectMembers,
  hasProjectAccess,
  removeAllProjectMembers,
  removeProjectMember,
  updateMemberRole
} from '../queries/project.query.js';
import { deleteTasksByProject } from '../queries/task.query.js';
import { findUserById } from '../queries/auth.query.js';
import { HTTP_STATUS, MESSAGES, ROLES } from '../utils/constants.js';

/**
 * Create new project
 * @param {object} projectData - Project data
 * @param {string} userId - Creator user ID
 * @returns {Promise<object>} Created project
 */
export const createNewProject = async (projectData, userId) => {
  const project = await createProject({
    ...projectData,
    createdBy: userId
  });

  // Add creator as project admin
  await addProjectMember({
    userId,
    projectId: project._id,
    role: ROLES.ADMIN
  });

  return await getProjectById(project._id);
};

/**
 * Get all projects for user
 * @param {string} userId - User ID
 * @returns {Promise<Array>} Array of projects
 */
export const getAllUserProjects = async (userId) => {
  return await getUserProjects(userId);
};

/**
 * Get single project by ID
 * @param {string} projectId - Project ID
 * @param {string} userId - User ID
 * @returns {Promise<object>} Project with members
 */
export const getProjectDetails = async (projectId, userId) => {
  const project = await getProjectById(projectId);

  if (!project) {
    const error = new Error(MESSAGES.PROJECT_NOT_FOUND);
    error.statusCode = HTTP_STATUS.NOT_FOUND;
    throw error;
  }

  // Check if user has access
  const access = await hasProjectAccess(userId, projectId);
  
  if (!access) {
    const error = new Error(MESSAGES.FORBIDDEN);
    error.statusCode = HTTP_STATUS.FORBIDDEN;
    throw error;
  }

  // Get project members
  const members = await getProjectMembers(projectId);

  return {
    ...project.toObject(),
    members
  };
};

/**
 * Delete project and all related data
 * @param {string} projectId - Project ID
 * @returns {Promise<void>}
 */
export const removeProject = async (projectId) => {
  const project = await getProjectById(projectId);

  if (!project) {
    const error = new Error(MESSAGES.PROJECT_NOT_FOUND);
    error.statusCode = HTTP_STATUS.NOT_FOUND;
    throw error;
  }

  // Delete all tasks in project
  await deleteTasksByProject(projectId);

  // Delete all project members
  await removeAllProjectMembers(projectId);

  // Delete project
  await deleteProject(projectId);
};

/**
 * Add member to project
 * @param {string} projectId - Project ID
 * @param {string} userId - User ID to add
 * @param {string} role - Member role
 * @returns {Promise<object>} Added member
 */
export const addMemberToProject = async (projectId, userId, role = ROLES.MEMBER) => {
  // Check if project exists
  const project = await getProjectById(projectId);
  
  if (!project) {
    const error = new Error(MESSAGES.PROJECT_NOT_FOUND);
    error.statusCode = HTTP_STATUS.NOT_FOUND;
    throw error;
  }

  // Check if user exists
  const user = await findUserById(userId);
  
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = HTTP_STATUS.NOT_FOUND;
    throw error;
  }

  // Add member
  const member = await addProjectMember({
    userId,
    projectId,
    role
  });

  return await member.populate('userId', 'name email role');
};

/**
 * Get all members of a project
 * Accessible by any user who belongs to the project
 * @param {string} projectId - Project ID
 * @param {string} userId - Requesting user ID
 * @returns {Promise<Array>} Array of project members
 */
export const getProjectMembersService = async (projectId, userId) => {
  const project = await getProjectById(projectId);

  if (!project) {
    const error = new Error(MESSAGES.PROJECT_NOT_FOUND);
    error.statusCode = HTTP_STATUS.NOT_FOUND;
    throw error;
  }

  // Check user has access (creator or member)
  const access = await hasProjectAccess(userId, projectId);

  if (!access) {
    const error = new Error(MESSAGES.FORBIDDEN);
    error.statusCode = HTTP_STATUS.FORBIDDEN;
    throw error;
  }

  return await getProjectMembers(projectId);
};

/**
 * Remove member from project
 * @param {string} projectId - Project ID
 * @param {string} memberId - ProjectMember ID (not userId)
 * @returns {Promise<void>}
 */
export const removeMemberFromProject = async (projectId, memberId) => {
  // Check if project exists
  const project = await getProjectById(projectId);
  
  if (!project) {
    const error = new Error(MESSAGES.PROJECT_NOT_FOUND);
    error.statusCode = HTTP_STATUS.NOT_FOUND;
    throw error;
  }

  // Remove member
  await removeProjectMember(memberId);
};

/**
 * Update member role in project
 * @param {string} projectId - Project ID
 * @param {string} memberId - ProjectMember ID
 * @param {string} role - New role (ADMIN/MEMBER)
 * @returns {Promise<object>} Updated member
 */
export const updateProjectMemberRole = async (projectId, memberId, role) => {
  // Check if project exists
  const project = await getProjectById(projectId);
  
  if (!project) {
    const error = new Error(MESSAGES.PROJECT_NOT_FOUND);
    error.statusCode = HTTP_STATUS.NOT_FOUND;
    throw error;
  }

  // Update member role
  return await updateMemberRole(memberId, role);
};
