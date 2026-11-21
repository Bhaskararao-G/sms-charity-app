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
import ProgramBeneficiary from "../models/ProgramBeneficiary.js";
import { legacyProgramEdits } from "../middleware/legacyProgramEdits.js";

const router = express.Router();

router.use(protect, adminOnly);

const legacyBeneficiary = legacyProgramEdits(ProgramBeneficiary, "beneficiaryId");
router.post("/create", legacyProgramEdits(), createBeneficiary);

router.get("/get", getAllBeneficiaries);

router.get("/details/:beneficiaryId", getBeneficiaryById);

router.get("/:programId", getProgramBeneficiaries);

router.put("/update/:beneficiaryId", legacyBeneficiary, updateBeneficiary);

router.patch("/archive/:beneficiaryId", legacyBeneficiary, archiveBeneficiary);
router.patch("/restore/:beneficiaryId", legacyBeneficiary, restoreBeneficiary);
router.patch("/activate/:beneficiaryId", legacyBeneficiary, activateBeneficiary);
router.patch("/deactivate/:beneficiaryId", legacyBeneficiary, deactivateBeneficiary);

export default router;
