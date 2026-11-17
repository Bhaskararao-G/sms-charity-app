import express from "express";

import {
  createDonation,
  updateDonation,
  getDonations,
  getDonationById,
  getDonationReceipt,
  downloadDonationReceipt,
  archiveDonation,
  activateDonation,
} from "../controllers/donationController.js";

import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

const router = express.Router();

// Admin-only access
router.use(protect, adminOnly);

// Other Donation Routes first
router.patch('/archive/:id', archiveDonation);
router.patch('/activate/:id', activateDonation);
router.get('/receipt/:receiptNumber/download', downloadDonationReceipt);
router.get('/receipt/:receiptNumber', getDonationReceipt);

// CRUD Routes
router.get('/', getDonations);
router.post('/', createDonation);
router.get('/:id', getDonationById);
router.patch('/:id', updateDonation);
export default router;
