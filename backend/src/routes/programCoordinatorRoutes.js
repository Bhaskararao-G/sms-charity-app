import express from 'express';

import {
  assignCoordinator,
  getProgramCoordinators,
  updateCoordinatorStatus
} from '../controllers/programCoordinatorController.js';

import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';

const router = express.Router();

// Only logged-in admins can manage coordinators
router.use(protect, adminOnly);

// Assign coordinator
router.post('/assign', assignCoordinator);

// Get coordinators of a program
router.get('/:programId', getProgramCoordinators);

// Activate or deactivate coordinator assignment
router.patch('/status/:assignmentId', updateCoordinatorStatus);

export default router;