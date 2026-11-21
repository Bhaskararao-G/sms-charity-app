
import express from 'express';
import { getPrograms, getProgramById, updateProgram, archiveProgram, restoreProgram } from '../controllers/programController.js';
import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';
import {
  saveProgramSetup, getProgramWorkflow, appendWorkflowMedia, downloadWorkflowMedia, changeProgramWorkflow
} from '../controllers/programWorkflowController.js';
import { uploadWorkflowMedia, validateProgramMedia } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// Only logged-in admins can manage programs
router.use(protect, adminOnly);

router.post('/create', uploadWorkflowMedia, validateProgramMedia, saveProgramSetup);
router.put('/workflow/:programId', uploadWorkflowMedia, validateProgramMedia, saveProgramSetup);
router.get('/workflow/:programId', getProgramWorkflow);
router.post('/workflow/:programId/media', uploadWorkflowMedia, validateProgramMedia, appendWorkflowMedia);
router.get('/workflow/:programId/media/:mediaId', downloadWorkflowMedia);
router.post('/workflow/:programId/:action', changeProgramWorkflow);

router.get('/get', getPrograms);
router.get('/get/:programId', getProgramById);
router.put('/update/:programId', updateProgram);
router.patch('/archive/:programId', archiveProgram);
router.patch('/restore/:programId', restoreProgram);
export default router;
