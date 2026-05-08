import {
  createNewTask,
  getAllUserTasks,
  getProjectTasks,
  getTaskDetails,
  updateTaskById,
  updateTaskProgress,
  assignTask,
  removeTask
} from '../services/task.service.js';
import { successResponse } from '../utils/responseHandler.js';
import { HTTP_STATUS, MESSAGES } from '../utils/constants.js';

/**
 * @route   POST /api/tasks
 * @desc    Create new task
 * @access  Private (any project member)
 */
export const createTask = async (req, res, next) => {
  try {
    const taskData = req.body;
    const userId = req.user._id;

    const task = await createNewTask(taskData, userId);

    successResponse(res, HTTP_STATUS.CREATED, MESSAGES.TASK_CREATED, task);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/tasks
 * @desc    Get all tasks for user's projects
 * @access  Private
 */
export const getTasks = async (req, res, next) => {
  try {
    const tasks = await getAllUserTasks(req.user._id);
    successResponse(res, HTTP_STATUS.OK, 'Tasks retrieved successfully', tasks);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/tasks/project/:projectId
 * @desc    Get tasks by project ID
 * @access  Private
 */
export const getTasksByProject = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const tasks = await getProjectTasks(projectId, req.user._id);
    successResponse(res, HTTP_STATUS.OK, 'Tasks retrieved successfully', tasks);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/tasks/:id
 * @desc    Get single task details
 * @access  Private (any project member)
 */
export const getTaskById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const task = await getTaskDetails(id, req.user._id);
    successResponse(res, HTTP_STATUS.OK, 'Task retrieved successfully', task);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/tasks/:id/progress
 * @desc    Update task progress percentage (assigned member or admin)
 * @access  Private
 */
export const updateProgress = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { progress } = req.body;

    const task = await updateTaskProgress(id, progress, req.user);
    successResponse(res, HTTP_STATUS.OK, 'Task progress updated successfully', task);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/tasks/:id
 * @desc    Update task
 *          ADMIN  → can update all fields (title, description, status, priority, assignedTo, dueDate)
 *          MEMBER → can only update status
 * @access  Private
 */
export const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const task = await updateTaskById(id, req.body, req.user); // pass full user

    successResponse(res, HTTP_STATUS.OK, MESSAGES.TASK_UPDATED, task);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/tasks/:id/assign
 * @desc    Assign task to a member (Admin only)
 * @access  Private (Admin only)
 */
export const assignTaskToMember = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { assignedTo } = req.body;

    const task = await assignTask(id, assignedTo, req.user);

    successResponse(res, HTTP_STATUS.OK, 'Task assigned successfully', task);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/tasks/:id
 * @desc    Delete task (Admin only)
 * @access  Private (Admin only)
 */
export const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    await removeTask(id, req.user._id);
    successResponse(res, HTTP_STATUS.OK, MESSAGES.TASK_DELETED);
  } catch (error) {
    next(error);
  }
};
