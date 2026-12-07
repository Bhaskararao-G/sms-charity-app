import mongoose from "mongoose";

const bloodDonationSchema = new mongoose.Schema(
  {
    donors: {
  type: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MemberDetails",
    },
  ],
  required: true,
  validate: {
    validator: (value) => Array.isArray(value) && value.length >= 1,
    message: "At least one donor is required",
  },
},

    beneficiaryName: {
      type: String,
      required: true,
      trim: true,
    },

    units: {
      type: Number,
     
      min: 1,
    },

    donationDate: {
      type: Date,
      required: true,
    },

    hospitalName: {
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
      enum: ["active", "cancelled", "archived"],
      default: "active",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

bloodDonationSchema.index({ donationDate: -1 });
bloodDonationSchema.index({ donors: 1 });
bloodDonationSchema.index({ beneficiaryName: 1 });

const BloodDonation = mongoose.model("BloodDonation", bloodDonationSchema);

export default BloodDonation;