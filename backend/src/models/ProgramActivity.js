import mongoose from 'mongoose';

const programActivitySchema = new mongoose.Schema(
  {
    activityName: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      required: true,
      trim: true
    },

    program: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Program',
      required: true
    },

    coordinator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required() { return !this.event; }
    },

    event: {
      type: String,
      enum: ['under_verification', 'verified', 'funded', 'handover', 'closed']
    },

    activityDate: {
      type: Date,
      required: true
    },

    location: {
      type: String,
      required: true,
      trim: true
    },

    status: {
  type: String,
  enum: ['planned', 'ongoing', 'completed', 'cancelled', 'archived'],
  default: 'planned'
},

previousStatus: {
  type: String,
  enum: ['planned', 'ongoing', 'completed', 'cancelled']
},

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  { timestamps: true }
);

const ProgramActivity = mongoose.model(
  'ProgramActivity',
  programActivitySchema
);

export default ProgramActivity;
