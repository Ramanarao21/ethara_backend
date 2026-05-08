import { errorResponse } from '../utils/responseHandler.js';
import { HTTP_STATUS, MESSAGES, ROLES } from '../utils/constants.js';
import { getUserProjectRole } from '../queries/project.query.js';

/**
 * Middleware to check if user is an admin (global role)
 */
export const isAdmin = (req, res, next) => {
  if (req.user.role !== ROLES.ADMIN) {
    return errorResponse(res, HTTP_STATUS.FORBIDDEN, MESSAGES.ADMIN_ONLY);
  }
  next();
};

/**
 * Middleware to check if user is a project admin
 * Checks ProjectMember role for specific project
 */
export const isProjectAdmin = async (req, res, next) => {
  try {
    const projectId = req.params.id || req.body.projectId;
    const userId = req.user._id;

    // Global admins have access to all projects
    if (req.user.role === ROLES.ADMIN) {
      return next();
    }

    // Check if user is project admin
    const membership = await getUserProjectRole(userId, projectId);

    if (!membership || membership.role !== ROLES.ADMIN) {
      return errorResponse(res, HTTP_STATUS.FORBIDDEN, MESSAGES.FORBIDDEN);
    }

    next();
  } catch (error) {
    return errorResponse(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, error.message);
  }
};

/**
 * Middleware to check if user has access to project (admin or member)
 */
export const hasProjectAccess = async (req, res, next) => {
  try {
    const projectId = req.params.id || req.params.projectId || req.body.projectId;
    const userId = req.user._id;

    // Global admins have access to all projects
    if (req.user.role === ROLES.ADMIN) {
      return next();
    }

    // Check if user is a member of the project
    const membership = await getUserProjectRole(userId, projectId);

    if (!membership) {
      return errorResponse(res, HTTP_STATUS.FORBIDDEN, MESSAGES.FORBIDDEN);
    }

    // Attach membership to request for later use
    req.projectMembership = membership;
    next();
  } catch (error) {
    return errorResponse(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, error.message);
  }
};
