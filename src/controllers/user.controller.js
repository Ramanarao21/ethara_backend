import { getAllUsers, getUsersNotInProject } from '../services/user.service.js';
import { successResponse } from '../utils/responseHandler.js';
import { HTTP_STATUS } from '../utils/constants.js';

/**
 * @route   GET /api/users
 * @desc    Get all users
 * @access  Private (Admin only)
 */
export const getUsers = async (req, res, next) => {
  try {
    const users = await getAllUsers();

    successResponse(
      res,
      HTTP_STATUS.OK,
      'Users retrieved successfully',
      users
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/users/available/:projectId
 * @desc    Get users NOT already in a project (for Add Member modal)
 * @access  Private (Admin only)
 */
export const getAvailableUsers = async (req, res, next) => {
  try {
    const { projectId } = req.params;

    const users = await getUsersNotInProject(projectId);

    successResponse(
      res,
      HTTP_STATUS.OK,
      'Available users retrieved successfully',
      users
    );
  } catch (error) {
    next(error);
  }
};
