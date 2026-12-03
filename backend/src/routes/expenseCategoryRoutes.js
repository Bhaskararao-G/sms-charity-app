import express from "express";

import {
  createExpenseCategory,
  getExpenseCategories,
  getExpenseCategoryById,
  updateExpenseCategory,
  deleteExpenseCategory,
  archiveExpenseCategory,
  activateExpenseCategory,
} from "../controllers/expenseCategoryController.js";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, adminOnly);

// Create expense category
router.post("/", createExpenseCategory);

// Get all expense categories
router.get("/", getExpenseCategories);

// Get expense category by ID
router.get("/:id", getExpenseCategoryById);

// Update expense category
router.put("/:id", updateExpenseCategory);

// Delete expense category
router.delete("/:id", deleteExpenseCategory);

// Archive expense category
router.patch("/:id/archive", archiveExpenseCategory);

// Activate expense category
router.patch("/:id/activate", activateExpenseCategory);

export default router;