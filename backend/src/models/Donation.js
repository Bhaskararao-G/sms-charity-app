
import mongoose from 'mongoose';

const donationSchema = new mongoose.Schema(
  {
    memberId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Member",
      required: true,
    },
    donorType: {
      type: String,
      enum: ['individual', 'organization'],
      required: true
    },

   user: {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'User'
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
    description: {
      type: String,
      default: "",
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
