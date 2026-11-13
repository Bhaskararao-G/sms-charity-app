import express from 'express';

import {
  createOrganization,
  getOrganizations,
  updateOrganization,
  archiveOrganization,
  activateOrganization,getOrganizationById
} from '../controllers/organizationController.js';

import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';

const router = express.Router();

router.use(protect, adminOnly);

router.post('/create', createOrganization);
router.get('/get', getOrganizations);
router.get('/get/:id', getOrganizationById);
router.put('/update/:id', updateOrganization);

router.patch('/archive/:id', archiveOrganization);
router.patch('/activate/:id', activateOrganization);

export default router;
