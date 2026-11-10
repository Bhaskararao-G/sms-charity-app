
import express from 'express';

import {
  createOrganization,
  getOrganizations
} from '../controllers/organizationController.js';

import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';

const router = express.Router();

// Admin-only access
router.use(protect, adminOnly);

// Create Organization
router.post('/create', createOrganization);

// Get Organizations
router.get('/get', getOrganizations);

export default router;
