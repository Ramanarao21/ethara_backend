import express from 'express';
import { getDashboard } from '../controllers/dashboard.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { asyncHandler } from '../middleware/error.middleware.js';

const router = express.Router();

// All routes are protected
router.use(protect);

// Dashboard route
router.get('/', asyncHandler(getDashboard));

export default router;
