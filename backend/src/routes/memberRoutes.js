
import express from 'express';
import { createMember, getMembers ,getMemberById,updateMember,archiveMember,activateMember} from '../controllers/memberController.js';
import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';

const router = express.Router();

router.post('/', protect, adminOnly, createMember);
router.get('/', protect, adminOnly, getMembers);
router.get('/:id', protect, adminOnly, getMemberById);
router.put('/:id', protect, adminOnly, updateMember);
router.patch('/:id/archive', protect, adminOnly, archiveMember);
router.patch('/:id/activate', protect, adminOnly, activateMember);
export default router;
