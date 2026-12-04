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
    color: {
      type: String,
      trim: true,
      default: "#8B5CF6",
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