
import mongoose from "mongoose";

const yearlyDonationSchema = new mongoose.Schema(
  {
    memberId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MemberDetails",
      required: true,
    },

    year: {
      type: Number,
      required: true,
    },

    totalAmount: {
      type: Number,
      default: 0,
      min: 0,
    },

    donationCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    permanentIdStatus: {
      type: String,
      enum: ["pending", "completed"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  }
);

// One yearly record per member
yearlyDonationSchema.index(
  { memberId: 1, year: 1 },
  { unique: true }
);

const YearlyDonation = mongoose.model(
  "YearlyDonation",
  yearlyDonationSchema
);

export default YearlyDonation;
