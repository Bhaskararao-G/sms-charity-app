import express from 'express';

import {
  createActivity,
  getProgramActivities,
  updateActivity,
  getActivityById,
  archiveActivity,
  restoreActivity
} from '../controllers/programActivityController.js';

import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';

const router = express.Router();

// Only logged-in admins can manage activities
router.use(protect, adminOnly);

// Create activity
router.post('/create', createActivity);
router.get('/details/:activityId', getActivityById);
// Get activities by program
router.get('/:programId', getProgramActivities);

// Update activity
router.put('/update/:activityId', updateActivity);

router.patch('/archive/:activityId', archiveActivity);
router.patch('/restore/:activityId', restoreActivity);

export default router;