
import express from 'express';
import { getDashboardActivities, getDashboardStats } from '../controllers/dashboardController.js';
import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';

const router = express.Router();

router.get('/stats', protect, adminOnly, getDashboardStats);
router.get('/activities', protect, adminOnly, getDashboardActivities);

export default router;
