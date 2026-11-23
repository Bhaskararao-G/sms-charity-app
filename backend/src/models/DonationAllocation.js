import mongoose from "mongoose";

const donationAllocationSchema = new mongoose.Schema(
  {
    donation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Donation",
      required: true,
    },

    program: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Program",
      required: true,
    },
    allocationId: {
      type: String,                         
      unique: true,
      required: true,
      trim: true,
    },

    allocatedAmount: {
      type: Number,
      required: true,
      min: 1,
    },

    allocationDate: {
      type: Date,
      default: Date.now,
    },

    purpose: {
      type: String,
      trim: true,
      default: "",
    },

    notes: {
      type: String,
      trim: true,
      default: "",
    },

    status: {
      type: String,
      enum: ["active", "archived"],
      default: "active",
    },

    allocatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

const DonationAllocation = mongoose.model(
  "DonationAllocation",
  donationAllocationSchema,
);

export default DonationAllocation;
