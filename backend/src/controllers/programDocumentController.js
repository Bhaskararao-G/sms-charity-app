import ProgramDocument from '../models/ProgramDocument.js';
import Program from '../models/Program.js';
import ProgramActivity from '../models/ProgramActivity.js';
import mongoose from 'mongoose';
import { unlink } from 'node:fs/promises';
const removeUploadedFile = async (filePath) => {
  if (!filePath) return;

  try {
    await unlink(filePath);
  } catch (error) {
    console.error('Uploaded file cleanup error:', error.message);
  }
};

export const uploadProgramDocument = async (req, res) => {
  try {
    const { programId, activityId, title, description } = req.body;

    if (!programId || !title?.trim()) {
      await removeUploadedFile(req.file?.path);
      return res.status(400).json({
        message: 'Program ID and title are required'
      });
    }

    if (!req.file) {
      return res.status(400).json({
        message: 'Please upload a file'
      });
    }

    const program = await Program.findOne({ programId });

    if (!program || program.status === 'archived') {
      await removeUploadedFile(req.file.path);
      return res.status(404).json({
        message: 'Program not found or archived'
      });
    }

    if (program.workflowState) {
      await removeUploadedFile(req.file.path);
      return res.status(409).json({ message: 'Upload media from the program workflow' });
    }

    let activity = null;

    if (activityId) {
      if (!mongoose.isValidObjectId(activityId)) {
        await removeUploadedFile(req.file.path);
        return res.status(400).json({
          message: 'Invalid activity ID'
        });
      }

      activity = await ProgramActivity.findOne({
        _id: activityId,
        program: program._id
      });

      if (!activity) {
        await removeUploadedFile(req.file.path);
        return res.status(400).json({
          message: 'Activity does not belong to this program'
        });
      }
    }

    const mimeType = req.file.mimetype;
    let fileType = 'document';

    if (mimeType.startsWith('image/')) {
      fileType = 'image';
    } else if (mimeType.startsWith('video/')) {
      fileType = 'video';
    }

    const document = await ProgramDocument.create({
      program: program._id,
      activity: activity?._id || null,
      title: title.trim(),
      description: description?.trim() || '',
      fileName: req.file.originalname,
      fileUrl: `/uploads/program-documents/${req.file.filename}`,
      fileType,
      mimeType,
      fileSize: req.file.size,
      uploadedBy: req.user._id
    });

    const populatedDocument = await ProgramDocument.findById(document._id)
      .populate('program', 'programId programName')
      .populate('activity', 'activityName')
      .populate('uploadedBy', 'fullName email');

    return res.status(201).json({
      message: 'Program document uploaded successfully',
      document: populatedDocument
    });
  } catch (error) {
    await removeUploadedFile(req.file?.path);
    console.error('Upload document error:', error);

    return res.status(500).json({
      message: 'Failed to upload program document',
      error: error.message
    });
  }
};

export const getProgramDocuments = async (req, res) => {
  try {
    const { programId } = req.params;

    const program = await Program.findOne({ programId });

    if (!program) {
      return res.status(404).json({
        message: 'Program not found'
      });
    }

    const documents = await ProgramDocument.find({
      program: program._id
    })
      .populate('program', 'programId programName')
      .populate('activity', 'activityName')
      .populate('uploadedBy', 'fullName email')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      programId: program.programId,
      programName: program.programName,
      totalDocuments: documents.length,
      documents
    });

  } catch (error) {
    console.error('Get program documents error:', error);

    return res.status(500).json({
      message: 'Failed to fetch program documents',
      error: error.message
    });
  }
};
export const getProgramDocumentById = async (req, res) => {
  try {
    const { documentId } = req.params;

    const document = await ProgramDocument.findById(documentId)
      .populate('program', 'programId programName')
      .populate('activity', 'activityName')
      .populate('uploadedBy', 'fullName email');

    if (!document) {
      return res.status(404).json({
        message: 'Program document not found'
      });
    }

    return res.status(200).json({ document });

  } catch (error) {
    return res.status(500).json({
      message: 'Failed to fetch program document',
      error: error.message
    });
  }
};


export const updateProgramDocument = async (req, res) => {
  try {
    const { documentId } = req.params;
    const { title, description, activityId } = req.body;

    if (!mongoose.isValidObjectId(documentId)) {
      return res.status(400).json({ message: 'Invalid document ID' });
    }

    const document = await ProgramDocument.findById(documentId);

    if (!document) {
      return res.status(404).json({
        message: 'Program document not found'
      });
    }

    if (document.status === 'archived') {
      return res.status(400).json({
        message: 'Cannot update an archived document'
      });
    }

    if (title !== undefined) {
      if (typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({
          message: 'Title cannot be empty'
        });
      }
      document.title = title.trim();
    }

    if (description !== undefined) {
      document.description = description.trim();
    }

    if (activityId !== undefined) {
      if (activityId === null || activityId === '') {
        document.activity = null;
      } else {
        if (!mongoose.isValidObjectId(activityId)) {
          return res.status(400).json({
            message: 'Invalid activity ID'
          });
        }

        const activity = await ProgramActivity.findOne({
          _id: activityId,
          program: document.program
        });

        if (!activity) {
          return res.status(400).json({
            message: 'Activity does not belong to this program'
          });
        }

        document.activity = activity._id;
      }
    }

    await document.save();

    const updatedDocument = await ProgramDocument.findById(document._id)
      .populate('program', 'programId programName')
      .populate('activity', 'activityName')
      .populate('uploadedBy', 'fullName email');

    return res.status(200).json({
      message: 'Program document updated successfully',
      document: updatedDocument
    });
  } catch (error) {
    console.error('Update document error:', error);
    return res.status(500).json({
      message: 'Failed to update program document',
      error: error.message
    });
  }
};


export const archiveProgramDocument = async (req, res) => {
  try {
    const { documentId } = req.params;

    if (!mongoose.isValidObjectId(documentId)) {
      return res.status(400).json({ message: 'Invalid document ID' });
    }

    const document = await ProgramDocument.findById(documentId);

    if (!document) {
      return res.status(404).json({
        message: 'Program document not found'
      });
    }

    if (document.status === 'archived') {
      return res.status(400).json({
        message: 'Document is already archived'
      });
    }

    document.status = 'archived';
    await document.save();

    const updatedDocument = await ProgramDocument.findById(document._id)
      .populate('program', 'programId programName')
      .populate('activity', 'activityName')
      .populate('uploadedBy', 'fullName email');

    return res.status(200).json({
      message: 'Program document archived successfully',
      document: updatedDocument
    });
  } catch (error) {
    console.error('Archive document error:', error);
    return res.status(500).json({
      message: 'Failed to archive program document',
      error: error.message
    });
  }
};

export const restoreProgramDocument = async (req, res) => {
  try {
    const { documentId } = req.params;

    if (!mongoose.isValidObjectId(documentId)) {
      return res.status(400).json({ message: 'Invalid document ID' });
    }

    const document = await ProgramDocument.findById(documentId);

    if (!document) {
      return res.status(404).json({
        message: 'Program document not found'
      });
    }

    if (document.status === 'active') {
      return res.status(400).json({
        message: 'Document is already active'
      });
    }

    document.status = 'active';
    await document.save();

    const updatedDocument = await ProgramDocument.findById(document._id)
      .populate('program', 'programId programName')
      .populate('activity', 'activityName')
      .populate('uploadedBy', 'fullName email');

    return res.status(200).json({
      message: 'Program document restored successfully',
      document: updatedDocument
    });
  } catch (error) {
    console.error('Restore document error:', error);
    return res.status(500).json({
      message: 'Failed to restore program document',
      error: error.message
    });
  }
};
