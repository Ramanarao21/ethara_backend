import { getUserDashboard } from '../services/dashboard.service.js';
import { successResponse } from '../utils/responseHandler.js';
import { HTTP_STATUS } from '../utils/constants.js';

/**
 * @route   GET /api/dashboard
 * @desc    Get dashboard statistics
 * @access  Private
 */
export const getDashboard = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const dashboard = await getUserDashboard(userId);

    successResponse(
      res,
      HTTP_STATUS.OK,
      'Dashboard data retrieved successfully',
      dashboard
    );
  } catch (error) {
    next(error);
  }
};
