import express from 'express';
import {
  uploadProgramDocument,
  getProgramDocuments,archiveProgramDocument
} from '../controllers/programDocumentController.js';

import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.use(protect, adminOnly);

router.post(
  '/upload',
  upload.single('file'),
  uploadProgramDocument
);

router.get('/:programId', getProgramDocuments);
router.patch('/archive/:documentId', archiveProgramDocument);

export default router;