
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    memberId: {
      type: String,
      unique: true,
      required: true
    },

    fullName: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    password: {
      type: String,
      required: true,
      select: false
    },

    role: {
      type: String,
      enum: ['admin', 'member'],
      default: 'member'
    },

    status: {
      type: String,
      enum: ['active', 'archived'],
      default: 'active'
    },

    memberDetails: {
      phoneNumber: {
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
      }
    },

    resetPasswordToken: {
      type: String,
      select: false
    },

    resetPasswordExpires: {
      type: Date,
      select: false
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

const User = mongoose.model('User', userSchema);

export default User;
