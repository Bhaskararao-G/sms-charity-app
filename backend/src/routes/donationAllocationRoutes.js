import express from 'express';

import {
  createAllocation,
  getProgramAllocations,
  getAllocationById,
  updateAllocation,
  archiveAllocation,
  restoreAllocation
} from '../controllers/donationAllocationController.js';

import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';

const router = express.Router();

router.use(protect, adminOnly);

router.post('/create', createAllocation);

router.get('/details/:allocationId', getAllocationById);

router.get('/program/:programId', getProgramAllocations);

router.put('/update/:allocationId', updateAllocation);

router.patch('/archive/:allocationId', archiveAllocation);

router.patch('/restore/:allocationId', restoreAllocation);

export default router;