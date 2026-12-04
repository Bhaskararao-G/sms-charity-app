
import express from "express";

import {
  createBloodDonation,
  getBloodDonations,
  getBloodDonationById,
  updateBloodDonation,
  deleteBloodDonation,
  archiveBloodDonation,
  activateBloodDonation,
} from "../controllers/bloodDonationController.js";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, adminOnly);

router.post("/", createBloodDonation);
router.get("/", getBloodDonations);
router.get("/:id", getBloodDonationById);
router.put("/:id", updateBloodDonation);
router.delete("/:id", deleteBloodDonation);
router.patch("/:id/archive", archiveBloodDonation);
router.patch("/:id/activate", activateBloodDonation);

export default router;
