import mongoose from 'mongoose';

const programCoordinatorSchema = new mongoose.Schema(
  {
    program: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Program',
      required: true
    },

    coordinator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active'
    },

    assignedAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

// Prevent assigning the same coordinator to the same program twice
programCoordinatorSchema.index(
  { program: 1, coordinator: 1 },
  { unique: true }
);

const ProgramCoordinator = mongoose.model(
  'ProgramCoordinator',
  programCoordinatorSchema
);

export default ProgramCoordinator;