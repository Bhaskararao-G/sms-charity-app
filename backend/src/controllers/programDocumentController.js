import ProgramDocument from '../models/ProgramDocument.js';
import Program from '../models/Program.js';
import ProgramActivity from '../models/ProgramActivity.js';

export const uploadProgramDocument = async (req, res) => {
  try {
    const { programId, activityId, title, description } = req.body;

    if (!programId || !title) {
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
      return res.status(404).json({
        message: 'Program not found or archived'
      });
    }

    let activity = null;

    if (activityId) {
      activity = await ProgramActivity.findOne({
        _id: activityId,
        program: program._id
      });

      if (!activity) {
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
      activity: activity ? activity._id : null,
      title,
      description,
      fileName: req.file.originalname,
      fileUrl: `/uploads/program-documents/${req.file.filename}`,
      fileType,
      mimeType,
      fileSize: req.file.size,
      uploadedBy: req.user._id
    });

    const populatedDocument = await ProgramDocument.findById(
      document._id
    )
      .populate('program', 'programId programName')
      .populate('activity', 'activityName')
      .populate('uploadedBy', 'fullName email');

    return res.status(201).json({
      message: 'Program document uploaded successfully',
      document: populatedDocument
    });

  } catch (error) {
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
export const archiveProgramDocument = async (req, res) => {
  try {
    const { documentId } = req.params;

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

    return res.status(200).json({
      message: 'Program document archived successfully',
      document
    });

  } catch (error) {
    console.error('Archive document error:', error);

    return res.status(500).json({
      message: 'Failed to archive program document',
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

    if (title !== undefined) document.title = title;
    if (description !== undefined) document.description = description;

    if (activityId !== undefined) {
      if (activityId === null || activityId === '') {
        document.activity = null;
      } else {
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
    return res.status(500).json({
      message: 'Failed to update program document',
      error: error.message
    });
  }
};
export const restoreProgramDocument = async (req, res) => {
  try {
    const { documentId } = req.params;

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

    return res.status(200).json({
      message: 'Program document restored successfully',
      document
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Failed to restore program document',
      error: error.message
    });
  }
};