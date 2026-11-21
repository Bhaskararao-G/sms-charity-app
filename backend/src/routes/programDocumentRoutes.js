import express from 'express';

import {
  uploadProgramDocument,
  getProgramDocuments,
  getProgramDocumentById,
  updateProgramDocument,
  archiveProgramDocument,
  restoreProgramDocument
} from '../controllers/programDocumentController.js';

import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';
import upload, { validateProgramMedia } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.use(protect, adminOnly);

router.post(
  '/upload',
  upload.single('file'),
  validateProgramMedia,
  uploadProgramDocument
);

router.get('/:programId', getProgramDocuments);

router.get('/details/:documentId', getProgramDocumentById);

router.put('/update/:documentId', updateProgramDocument);

router.patch('/archive/:documentId', archiveProgramDocument);

router.patch('/restore/:documentId', restoreProgramDocument);

export default router;
