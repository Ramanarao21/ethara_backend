import {
  createTask,
  getTasksByProjects,
  getTasksByProjectId,
  getTaskById,
  updateTask,
  deleteTask
} from '../queries/task.query.js';
import { getUserProjects, hasProjectAccess } from '../queries/project.query.js';
import { HTTP_STATUS, MESSAGES, ROLES } from '../utils/constants.js';

/**
 * Create new task
 * @param {object} taskData - Task data
 * @param {string} userId - Creator user ID
 * @returns {Promise<object>} Created task
 */
export const createNewTask = async (taskData, userId) => {
  const access = await hasProjectAccess(userId, taskData.projectId);
  
  if (!access) {
    const error = new Error(MESSAGES.FORBIDDEN);
    error.statusCode = HTTP_STATUS.FORBIDDEN;
    throw error;
  }

  const task = await createTask({
    ...taskData,
    createdBy: userId
  });

  return await getTaskById(task._id);
};

/**
 * Get all tasks for user's projects
 * @param {string} userId - User ID
 * @returns {Promise<Array>} Array of tasks
 */
export const getAllUserTasks = async (userId) => {
  const projects = await getUserProjects(userId);
  const projectIds = projects.map(p => p._id);
  return await getTasksByProjects(projectIds);
};

/**
 * Get tasks by project ID
 * @param {string} projectId - Project ID
 * @param {string} userId - User ID
 * @returns {Promise<Array>} Array of tasks
 */
export const getProjectTasks = async (projectId, userId) => {
  const access = await hasProjectAccess(userId, projectId);
  
  if (!access) {
    const error = new Error(MESSAGES.FORBIDDEN);
    error.statusCode = HTTP_STATUS.FORBIDDEN;
    throw error;
  }

  return await getTasksByProjectId(projectId);
};

/**
 * Update task
 * - ADMIN: can update all fields including assignedTo
 * - MEMBER: can only update status (cannot reassign tasks)
 * @param {string} taskId - Task ID
 * @param {object} updateData - Data to update
 * @param {object} requestingUser - Full user object (has role)
 * @returns {Promise<object>} Updated task
 */
export const updateTaskById = async (taskId, updateData, requestingUser) => {
  const task = await getTaskById(taskId);

  if (!task) {
    const error = new Error(MESSAGES.TASK_NOT_FOUND);
    error.statusCode = HTTP_STATUS.NOT_FOUND;
    throw error;
  }

  const access = await hasProjectAccess(requestingUser._id, task.projectId._id);
  
  if (!access) {
    const error = new Error(MESSAGES.FORBIDDEN);
    error.statusCode = HTTP_STATUS.FORBIDDEN;
    throw error;
  }

  // MEMBER can only update status — strip everything else
  if (requestingUser.role !== ROLES.ADMIN) {
    const { status } = updateData;
    return await updateTask(taskId, { status });
  }

  // ADMIN can update all fields including assignedTo
  return await updateTask(taskId, updateData);
};

/**
 * Assign task to a user (Admin only)
 * @param {string} taskId - Task ID
 * @param {string} assignedTo - User ID to assign to
 * @param {object} requestingUser - Admin user object
 * @returns {Promise<object>} Updated task
 */
export const assignTask = async (taskId, assignedTo, requestingUser) => {
  // Only admin can assign
  if (requestingUser.role !== ROLES.ADMIN) {
    const error = new Error(MESSAGES.ADMIN_ONLY);
    error.statusCode = HTTP_STATUS.FORBIDDEN;
    throw error;
  }

  const task = await getTaskById(taskId);

  if (!task) {
    const error = new Error(MESSAGES.TASK_NOT_FOUND);
    error.statusCode = HTTP_STATUS.NOT_FOUND;
    throw error;
  }

  return await updateTask(taskId, { assignedTo });
};

/**
 * Delete task
 * @param {string} taskId - Task ID
 * @param {string} userId - User ID
 * @returns {Promise<void>}
 */
export const removeTask = async (taskId, userId) => {
  const task = await getTaskById(taskId);

  if (!task) {
    const error = new Error(MESSAGES.TASK_NOT_FOUND);
    error.statusCode = HTTP_STATUS.NOT_FOUND;
    throw error;
  }

  const access = await hasProjectAccess(userId, task.projectId._id);
  
  if (!access) {
    const error = new Error(MESSAGES.FORBIDDEN);
    error.statusCode = HTTP_STATUS.FORBIDDEN;
    throw error;
  }

  await deleteTask(taskId);
};

/**
 * Get single task details by ID
 * @param {string} taskId - Task ID
 * @param {string} userId - Requesting user ID
 * @returns {Promise<object>} Task details
 */
export const getTaskDetails = async (taskId, userId) => {
  const task = await getTaskById(taskId);

  if (!task) {
    const error = new Error(MESSAGES.TASK_NOT_FOUND);
    error.statusCode = HTTP_STATUS.NOT_FOUND;
    throw error;
  }

  // Check user has access to the project this task belongs to
  const access = await hasProjectAccess(userId, task.projectId._id);

  if (!access) {
    const error = new Error(MESSAGES.FORBIDDEN);
    error.statusCode = HTTP_STATUS.FORBIDDEN;
    throw error;
  }

  return task;
};

/**
 * Update task progress (assigned member only)
 * Progress is 0-100 integer
 * When progress hits 100, status auto-sets to COMPLETED
 * When progress drops below 100, status auto-sets to IN_PROGRESS
 * @param {string} taskId - Task ID
 * @param {number} progress - Progress value (0-100)
 * @param {object} requestingUser - User making the request
 * @returns {Promise<object>} Updated task
 */
export const updateTaskProgress = async (taskId, progress, requestingUser) => {
  const task = await getTaskById(taskId);

  if (!task) {
    const error = new Error(MESSAGES.TASK_NOT_FOUND);
    error.statusCode = HTTP_STATUS.NOT_FOUND;
    throw error;
  }

  // Only the assigned member or admin can update progress
  const isAssigned = task.assignedTo &&
    task.assignedTo._id.toString() === requestingUser._id.toString();
  const isAdmin = requestingUser.role === ROLES.ADMIN;

  if (!isAssigned && !isAdmin) {
    const error = new Error('Only the assigned member or admin can update progress');
    error.statusCode = HTTP_STATUS.FORBIDDEN;
    throw error;
  }

  // Auto-update status based on progress
  let status = task.status;
  if (progress === 100) {
    status = 'COMPLETED';
  } else if (progress > 0 && task.status === 'TODO') {
    status = 'IN_PROGRESS';
  } else if (progress === 0) {
    status = 'TODO';
  }

  return await updateTask(taskId, { progress, status });
};
