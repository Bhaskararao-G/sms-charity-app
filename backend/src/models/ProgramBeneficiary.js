import mongoose from 'mongoose';

const programBeneficiarySchema = new mongoose.Schema(
  {
    program: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Program',
      required: true
    },

    beneficiaryId: {
      type: String,
      unique: true,
      required: true,trim: true
    },

    fullName: {
      type: String,
      required: true,
      trim: true
    },

    age: {
      type: Number,
      min: 1
    },

    gender: {
      type: String,
      enum: ['male', 'female', 'other']
    },

    phone: {
      type: String,
      trim: true
    },

    email: {
      type: String,
      trim: true,
      lowercase: true
    },

    address: {
      type: String,
      trim: true
    },

    education: {
      type: String,
      trim: true
    },

    occupation: {
      type: String,
      trim: true
    },

    assistanceDetails: {
      type: String,
      trim: true
    },

    status: {
      type: String,
      enum: ['active', 'inactive','archived'],
      default: 'active'
    },

    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  { timestamps: true }
);

const ProgramBeneficiary = mongoose.model(
  'ProgramBeneficiary',
  programBeneficiarySchema
);

export default ProgramBeneficiary;