
import mongoose from 'mongoose';

const memberSchema = new mongoose.Schema(
  {
    // Links an admin's member profile to their User account.
    // Ordinary members do not have a User account.
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      unique: true,
      sparse: true
    },

    fullName: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },

    phoneNumber: {
      type: String,
      trim: true
    },

    location: {
      type: String,
      trim: true
    },

    bloodGroup: {
      type: String,
      trim: true
    },

    education: {
      type: String,
      trim: true
    },

    address: {
      type: String,
      trim: true
    },

    occupation: {
      type: String,
      trim: true
    },

    status: {
      type: String,
      enum: ['active', 'archived'],
      default: 'active'
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  {
    timestamps: true
  }
);

const Member = mongoose.model('Member', memberSchema);

export default Member;
