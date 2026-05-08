import express from 'express';
import { getUsers, getAvailableUsers } from '../controllers/user.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { isAdmin } from '../middleware/role.middleware.js';
import { asyncHandler } from '../middleware/error.middleware.js';

const router = express.Router();

router.use(protect);

// GET /api/users — all users (admin only)
router.get('/', isAdmin, asyncHandler(getUsers));

// GET /api/users/available/:projectId — users NOT in a project (for Add Member modal)
router.get('/available/:projectId', isAdmin, asyncHandler(getAvailableUsers));

export default router;
