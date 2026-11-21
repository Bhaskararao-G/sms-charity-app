import express from 'express';

import {
  getProgramActivities,
  getActivityById
} from '../controllers/programActivityController.js';

import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';

const router = express.Router();

// Only logged-in admins can manage activities
router.use(protect, adminOnly);

router.get('/details/:activityId', getActivityById);
// Get activities by program
router.get('/:programId', getProgramActivities);

export default router;
