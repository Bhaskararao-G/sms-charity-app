import express from "express";

import {
  createBeneficiary,
  getProgramBeneficiaries,
  getBeneficiaryById,
  updateBeneficiary,
  archiveBeneficiary,
  restoreBeneficiary,
  getAllBeneficiaries,
  activateBeneficiary,
  deactivateBeneficiary,
} from "../controllers/programBeneficiaryController.js";

import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

const router = express.Router();

router.use(protect, adminOnly);

router.post("/create", createBeneficiary);

router.get("/get", getAllBeneficiaries);

router.get("/details/:beneficiaryId", getBeneficiaryById);

router.get("/:programId", getProgramBeneficiaries);

router.put("/update/:beneficiaryId", updateBeneficiary);

router.patch("/archive/:beneficiaryId", archiveBeneficiary);
router.patch("/restore/:beneficiaryId", restoreBeneficiary);
router.patch("/activate/:beneficiaryId", activateBeneficiary);
router.patch("/deactivate/:beneficiaryId", deactivateBeneficiary);

export default router;
