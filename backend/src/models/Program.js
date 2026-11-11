import mongoose from 'mongoose';

const programSchema = new mongoose.Schema(
  {
    programId: {
  type: String,
  required: true,
  unique: true
},
    programName: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      required: true,
      trim: true
    },

    objectives: [{
      type: String,
      trim: true
    }],

    startDate: {
      type: Date,
      required: true
    },

    endDate: {
      type: Date,
      required: true
    },

    location: {
      type: String,
      required: true,
      trim: true
    },

    budget: {
      type: Number,
      required: true,
      min: 0
    },

    allocatedAmount: {
      type: Number,
      default: 0,
      min: 0
    },

    status: {
      type: String,
      enum: ['planned', 'active', 'completed', 'archived'],
      default: 'planned'
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  { timestamps: true }
);

const Program = mongoose.model('Program', programSchema);

export default Program;