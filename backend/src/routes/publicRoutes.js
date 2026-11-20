import express from "express";

import {
  getPublicGallery,
  getPublicImpact,
  getPublicPrograms,
} from "../controllers/publicControllers.js";

const router = express.Router();

// PUBLIC ROUTES
router.get("/impact", getPublicImpact);
router.get("/programs", getPublicPrograms);
router.get("/gallery", getPublicGallery);

export default router;