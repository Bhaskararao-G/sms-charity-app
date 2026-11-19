import mongoose from 'mongoose';

const programDocumentSchema = new mongoose.Schema(
{
    program: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Program',
      required: true
    },

    activity: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ProgramActivity',
      default: null
    },

    title: {
      type: String,
      required: true,
      trim: true
    },
      image: {
      type: String,
      default: "",
    },

    description: {
      type: String,
      trim: true,
      default: ''
    },

    fileName: {
      type: String,
      required: true
    },

    fileUrl: {
      type: String,
      required: true
    },
    

    fileType: {
      type: String,
      enum: ['image', 'video', 'document'],
      required: true
    },

    mimeType: {
      type: String,
      required: true
    },

    fileSize: {
      type: Number,
      required: true,
      min: 1
    },

    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    status: {
  type: String,
  enum: ['active', 'archived'],
  default: 'active'
}
  },
  { timestamps: true }
);

const ProgramDocument = mongoose.model(
  'ProgramDocument',
  programDocumentSchema
);

export default ProgramDocument;