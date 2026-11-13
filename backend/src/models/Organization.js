
import mongoose from 'mongoose';

const organizationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true
    },status: {
  type: String,
  enum: ['active', 'archived'],
  default: 'active'
}
  },
  { timestamps: true }
);

const Organization = mongoose.model(
  'Organization',
  organizationSchema
);

export default Organization;

