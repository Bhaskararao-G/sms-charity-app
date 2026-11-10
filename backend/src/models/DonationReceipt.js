
import mongoose from 'mongoose';

const donationReceiptSchema = new mongoose.Schema(
  {
    receiptNumber: {
      type: String,
      required: true,
      unique: true
    },

    donation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Donation',
      required: true
    },

    receiptDate: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

const DonationReceipt = mongoose.model(
  'DonationReceipt',
  donationReceiptSchema
);

export default DonationReceipt;
