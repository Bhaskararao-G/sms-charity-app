
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { open, unlink } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const uploadDir = fileURLToPath(new URL('../uploads/program-documents/', import.meta.url));
export const workflowMediaDir = fileURLToPath(new URL('../../private/program-media/', import.meta.url));

const allowedTypes = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/gif': ['.gif'],
  'image/webp': ['.webp'],
  'video/mp4': ['.mp4'],
  'video/webm': ['.webm'],
  'video/quicktime': ['.mov']
};

const unsupportedMedia = (message) => Object.assign(new Error(message), { code: 'UNSUPPORTED_PROGRAM_MEDIA' });

const createStorage = (directory) => multer.diskStorage({
  destination: (req, file, cb) => {
    fs.mkdir(directory, { recursive: true }, (error) => cb(error, directory));
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const uniqueName = `${randomUUID()}${extension}`;
    cb(null, uniqueName);
  }
});

const fileFilter = (req, file, cb) => {
  const extension = path.extname(file.originalname).toLowerCase();
  const validExtensions = allowedTypes[file.mimetype];

  if (!validExtensions || !validExtensions.includes(extension)) {
    return cb(unsupportedMedia('Upload a supported image or video file'));
  }

  cb(null, true);
};

const createUpload = (directory) => multer({
  storage: createStorage(directory),
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024,
    files: 10
  }
});

const upload = createUpload(uploadDir);
export const uploadWorkflowMedia = createUpload(workflowMediaDir).array('files', 10);

const signatures = {
  'image/jpeg': (bytes) => bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])),
  'image/png': (bytes) => bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')),
  'image/gif': (bytes) => /^GIF8[79]a$/.test(bytes.toString('ascii', 0, 6)),
  'image/webp': (bytes) => bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP',
  'video/mp4': (bytes) => bytes.toString('ascii', 4, 8) === 'ftyp' &&
    /^(isom|iso[2-9]|mp4[12]|avc1|M4V |MSNV|dash|cmf[cs])$/.test(bytes.toString('ascii', 8, 12)),
  'video/webm': (bytes) => bytes.subarray(0, 4).equals(Buffer.from('1a45dfa3', 'hex')) && bytes.includes('webm'),
  'video/quicktime': (bytes) => bytes.toString('ascii', 4, 12) === 'ftypqt  '
};

export async function removeUploadedFiles(paths) {
  await Promise.all(paths.map(async (filePath) => {
    try {
      await unlink(filePath);
    } catch (error) {
      if (error.code !== 'ENOENT') console.error('Program media cleanup failed:', error.message);
    }
  }));
}

export async function validateProgramMedia(req, _res, next) {
  const files = req.files ?? (req.file ? [req.file] : []);
  try {
    for (const file of files) {
      const handle = await open(file.path);
      try {
        const { buffer, bytesRead } = await handle.read(Buffer.alloc(4096), 0, 4096, 0);
        if (!signatures[file.mimetype]?.(buffer.subarray(0, bytesRead))) {
          throw unsupportedMedia('File content must match a supported image or video format');
        }
      } finally {
        await handle.close();
      }
    }
    next();
  } catch (error) {
    await removeUploadedFiles(files.map((file) => file.path));
    next(error);
  }
}

export default upload;
