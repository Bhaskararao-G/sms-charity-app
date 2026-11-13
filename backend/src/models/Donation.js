
import mongoose from 'mongoose';

const donationSchema = new mongoose.Schema(
  {
    donorType: {
      type: String,
      enum: ['individual', 'organization'],
      required: true
    },

    member: {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'MemberDetails'
},

    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization'
    },

    amount: {
      type: Number,
      required: true,
      min: 1
    },

    paymentMethod: {
      type: String,
      enum: ['cash', 'upi', 'bank_transfer', 'cheque'],
      required: true
    },

    purpose: {
      type: String,
      default: 'General'
    },

    donationDate: {
      type: Date,
      default: Date.now
    },status: {
  type: String,
  enum: ['active', 'archived'],
  default: 'active'
}
  },
  { timestamps: true }
);

const Donation = mongoose.model('Donation', donationSchema);

export default Donation;
