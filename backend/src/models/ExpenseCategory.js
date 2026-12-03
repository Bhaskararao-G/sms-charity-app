import mongoose from "mongoose";

const expenseCategorySchema = new mongoose.Schema(
  {
    categoryName: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  { timestamps: true }
);

expenseCategorySchema.index({ categoryName: 1 }, { unique: true });

export default mongoose.model("ExpenseCategory", expenseCategorySchema);