
import express from 'express';

import {
  createMember,
  getAllMemberDetails,
  getMemberDetailsById,
  updateMemberDetails
} from '../controllers/memberDetailsController.js';

import {
  protect,
  adminOnly
} from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require Admin authentication
router.use(protect, adminOnly);

// Create Member
router.post('/', createMember);

// Get All Members
router.get('/', getAllMemberDetails);

// Get Member By ID
router.get('/:id', getMemberDetailsById);

// Update Member Details
router.put('/:id', updateMemberDetails);

export default router;
