import express from 'express';
import {
  createTask,
  getTasks,
  getTasksByProject,
  getTaskById,
  updateTask,
  updateProgress,
  assignTaskToMember,
  deleteTask
} from '../controllers/task.controller.js';
import {
  createTaskValidation,
  updateTaskValidation,
  taskIdValidation,
  projectIdParamValidation
} from '../validations/task.validation.js';
import { body } from 'express-validator';
import { validate } from '../middleware/validate.middleware.js';
import { protect } from '../middleware/auth.middleware.js';
import { isAdmin } from '../middleware/role.middleware.js';
import { asyncHandler } from '../middleware/error.middleware.js';

const router = express.Router();

router.use(protect);

// Any project member
router.post('/', createTaskValidation, validate, asyncHandler(createTask));
router.get('/', asyncHandler(getTasks));

// specific routes BEFORE /:id to avoid conflicts
router.get('/project/:projectId', projectIdParamValidation, validate, asyncHandler(getTasksByProject));

// Single task details
router.get('/:id', taskIdValidation, validate, asyncHandler(getTaskById));

// Update progress — assigned member or admin
router.patch(
  '/:id/progress',
  taskIdValidation,
  body('progress')
    .notEmpty().withMessage('progress is required')
    .isInt({ min: 0, max: 100 }).withMessage('progress must be a number between 0 and 100'),
  validate,
  asyncHandler(updateProgress)
);

// ADMIN → all fields | MEMBER → status only (handled inside service)
router.patch('/:id', updateTaskValidation, validate, asyncHandler(updateTask));

// ADMIN only — assign task to a member
router.patch(
  '/:id/assign',
  taskIdValidation,
  body('assignedTo').notEmpty().withMessage('assignedTo is required').isMongoId().withMessage('Invalid user ID'),
  validate,
  isAdmin,
  asyncHandler(assignTaskToMember)
);

// ADMIN only — delete task
router.delete('/:id', taskIdValidation, validate, isAdmin, asyncHandler(deleteTask));

export default router;
