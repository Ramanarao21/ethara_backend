import express from 'express';
import {
  createProject,
  getProjects,
  getProject,
  deleteProject,
  addMember,
  getProjectMembers,
  removeMember,
  updateMemberRole
} from '../controllers/project.controller.js';
import {
  createProjectValidation,
  projectIdValidation,
  addMemberValidation
} from '../validations/project.validation.js';
import { validate } from '../middleware/validate.middleware.js';
import { protect } from '../middleware/auth.middleware.js';
import { isAdmin, isProjectAdmin } from '../middleware/role.middleware.js';
import { asyncHandler } from '../middleware/error.middleware.js';

const router = express.Router();

// All routes require login
router.use(protect);

// Project CRUD — specific routes BEFORE param routes
router.post('/', createProjectValidation, validate, isAdmin, asyncHandler(createProject));
router.get('/', asyncHandler(getProjects));
router.delete('/:id', projectIdValidation, validate, isAdmin, asyncHandler(deleteProject));

// Member management — defined BEFORE /:id GET to avoid conflict
router.post('/:id/members', addMemberValidation, validate, isAdmin, asyncHandler(addMember));
router.get('/:id/members', projectIdValidation, validate, asyncHandler(getProjectMembers));
router.delete('/:id/members/:memberId', projectIdValidation, validate, isAdmin, asyncHandler(removeMember));
router.patch('/:id/members/:memberId', projectIdValidation, validate, isAdmin, asyncHandler(updateMemberRole));

// /:id must come LAST to avoid swallowing sub-routes
router.get('/:id', projectIdValidation, validate, asyncHandler(getProject));

export default router;
