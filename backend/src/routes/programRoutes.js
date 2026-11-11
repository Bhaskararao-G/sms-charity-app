
import express from 'express';
import { createProgram , getPrograms,getProgramById,updateProgram,archiveProgram,restoreProgram} from '../controllers/programController.js';
import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';

const router = express.Router();

// Only logged-in admins can manage programs
router.use(protect, adminOnly);

// Create Program
router.post('/create', createProgram);
router.get('/get', getPrograms);
router.get('/get/:programId', getProgramById);
router.put('/update/:programId', updateProgram);
router.patch('/archive/:programId', archiveProgram);
router.patch('/restore/:programId', restoreProgram);
export default router;
