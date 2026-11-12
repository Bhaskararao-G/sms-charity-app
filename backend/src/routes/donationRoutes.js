
import express from 'express';

import {
  createDonation,
  updateDonation,
  getDonations,getDonationReceipt,downloadDonationReceipt,archiveDonation, activateDonation
} from '../controllers/donationController.js';

import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';


const router = express.Router();

// Admin-only access
router.use(protect, adminOnly);

// Create Donation
router.post('/create', createDonation);

// Update Donation
router.put('/update/:id', updateDonation);
router.get('/get', getDonations);
router.patch('/archive/:id', archiveDonation);
router.patch('/activate/:id', activateDonation);
router.get('/receipt/:receiptNumber', getDonationReceipt);
router.get(
  '/receipt/:receiptNumber/download',
  downloadDonationReceipt
);

export default router;
