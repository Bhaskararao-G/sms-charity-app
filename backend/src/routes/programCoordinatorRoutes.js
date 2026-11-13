import express from 'express';

import {
  assignCoordinator,
  getProgramCoordinators,
  updateCoordinatorStatus,
  getCoordinatorAssignmentById,
  updateCoordinatorAssignment
} from '../controllers/programCoordinatorController.js';

import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';

const router = express.Router();

// Only logged-in admins can manage coordinators
router.use(protect, adminOnly);

// Assign coordinator
router.post('/assign', assignCoordinator);

// Get individual assignment
router.get('/details/:assignmentId', getCoordinatorAssignmentById);

// Get all coordinators of a program
router.get('/:programId', getProgramCoordinators);

// Change coordinator in existing assignment
router.put('/update/:assignmentId', updateCoordinatorAssignment);

// Activate or deactivate assignment
router.patch('/status/:assignmentId', updateCoordinatorStatus);

export default router;