import {
  createNewProject,
  getAllUserProjects,
  getProjectDetails,
  removeProject,
  addMemberToProject,
  getProjectMembersService,
  removeMemberFromProject,
  updateProjectMemberRole
} from '../services/project.service.js';
import { successResponse } from '../utils/responseHandler.js';
import { HTTP_STATUS, MESSAGES } from '../utils/constants.js';

/**
 * @route   POST /api/projects
 * @desc    Create new project
 * @access  Private
 */
export const createProject = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    const userId = req.user._id;

    const project = await createNewProject({ name, description }, userId);

    successResponse(
      res,
      HTTP_STATUS.CREATED,
      MESSAGES.PROJECT_CREATED,
      project
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/projects
 * @desc    Get all projects for user
 * @access  Private
 */
export const getProjects = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const projects = await getAllUserProjects(userId);

    successResponse(
      res,
      HTTP_STATUS.OK,
      'Projects retrieved successfully',
      projects
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/projects/:id
 * @desc    Get project by ID
 * @access  Private
 */
export const getProject = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const project = await getProjectDetails(id, userId);

    successResponse(
      res,
      HTTP_STATUS.OK,
      'Project retrieved successfully',
      project
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/projects/:id
 * @desc    Delete project
 * @access  Private (Admin only)
 */
export const deleteProject = async (req, res, next) => {
  try {
    const { id } = req.params;

    await removeProject(id);

    successResponse(
      res,
      HTTP_STATUS.OK,
      MESSAGES.PROJECT_DELETED
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/projects/:id/members
 * @desc    Add member to project
 * @access  Private (Project Admin only)
 */
export const addMember = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { userId, role } = req.body;

    const member = await addMemberToProject(id, userId, role);

    successResponse(
      res,
      HTTP_STATUS.CREATED,
      MESSAGES.MEMBER_ADDED,
      member
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/projects/:id/members
 * @desc    Get all members of a project
 * @access  Private (any project member or admin)
 */
export const getProjectMembers = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const members = await getProjectMembersService(id, userId);

    successResponse(
      res,
      HTTP_STATUS.OK,
      'Project members retrieved successfully',
      members
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/projects/:id/members/:memberId
 * @desc    Remove member from project
 * @access  Private (Project Admin only)
 */
export const removeMember = async (req, res, next) => {
  try {
    const { id, memberId } = req.params;

    await removeMemberFromProject(id, memberId);

    successResponse(
      res,
      HTTP_STATUS.OK,
      MESSAGES.MEMBER_REMOVED
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/projects/:id/members/:memberId
 * @desc    Update member role in project
 * @access  Private (Project Admin only)
 */
export const updateMemberRole = async (req, res, next) => {
  try {
    const { id, memberId } = req.params;
    const { role } = req.body;

    const member = await updateProjectMemberRole(id, memberId, role);

    successResponse(
      res,
      HTTP_STATUS.OK,
      'Member role updated successfully',
      member
    );
  } catch (error) {
    next(error);
  }
};
