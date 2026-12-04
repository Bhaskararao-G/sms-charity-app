import ExpenseCategory from "../models/ExpenseCategory.js";
const EXPENSE_CATEGORY_COLORS = [
  "#F59E0B", // Orange
  "#8B5CF6", // Purple
  "#EC4899", // Pink
  "#06B6D4", // Cyan
  "#EF4444", // Red
  "#84CC16", // Lime
  "#6366F1", // Indigo
  "#14B8A6", // Teal
  "#D946EF", // Magenta
  "#A3A3A3", // Grey
];

const getNextCategoryColor = async () => {
  const categories = await ExpenseCategory.find()
    .select("color")
    .lean();

  const usedColors = new Set(
    categories.map((item) => item.color).filter(Boolean)
  );

  return (
    EXPENSE_CATEGORY_COLORS.find((color) => !usedColors.has(color)) ||
    EXPENSE_CATEGORY_COLORS[categories.length % EXPENSE_CATEGORY_COLORS.length]
  );
};
// 1. Create Expense Category
export const createExpenseCategory = async (req, res) => {
  try {
    const { categoryName, description } = req.body;

    if (!categoryName || !categoryName.trim()) {
      return res.status(400).json({
        message: "Category name is required",
      });
    }

    const existingCategory = await ExpenseCategory.findOne({
      categoryName: categoryName.trim(),
    });

    if (existingCategory) {
      return res.status(409).json({
        message: "Expense category already exists",
      });
    }
const color = await getNextCategoryColor();
    const category = await ExpenseCategory.create({
      categoryName: categoryName.trim(),
      description: description?.trim() || "",
        color,
    });

    return res.status(201).json({
      message: "Expense category created successfully",
      category,
    });
  } catch (error) {
    console.error("Create expense category error:", error);

    return res.status(500).json({
      message: "Failed to create expense category",
      error: error.message,
    });
  }
};

// 2. Get Expense Categories with Search, Filter and Pagination
export const getExpenseCategories = async (req, res) => {
  try {
    const { q = "", status = "", page = 1, limit = 10 } = req.query;

    const currentPage = Math.max(1, parseInt(page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));

    const filter = {};

    // Search category name and description
    if (q.trim()) {
      filter.$or = [
        { categoryName: { $regex: q.trim(), $options: "i" } },
        { description: { $regex: q.trim(), $options: "i" } },
      ];
    }

    // Filter by status
    if (["active", "inactive"].includes(status)) {
      filter.status = status;
    }

    const totalCategories = await ExpenseCategory.countDocuments(filter);
    const totalPages = Math.ceil(totalCategories / pageSize);

    const categories = await ExpenseCategory.find(filter)
      .sort({ createdAt: -1 })
      .skip((currentPage - 1) * pageSize)
      .limit(pageSize);

    return res.status(200).json({
      message: "Expense categories fetched successfully",
      totalCategories,
      currentPage,
      totalPages,
      limit: pageSize,
      categories,
    });
  } catch (error) {
    console.error("Get expense categories error:", error);

    return res.status(500).json({
      message: "Failed to fetch expense categories",
      error: error.message,
    });
  }
};
// 3. Get Expense Category By ID
export const getExpenseCategoryById = async (req, res) => {
  try {
    const category = await ExpenseCategory.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        message: "Expense category not found",
      });
    }

    return res.status(200).json({
      message: "Expense category fetched successfully",
      category,
    });
  } catch (error) {
    console.error("Get expense category error:", error);

    return res.status(500).json({
      message: "Failed to fetch expense category",
      error: error.message,
    });
  }
};

// 4. Update Expense Category
export const updateExpenseCategory = async (req, res) => {
  try {
    const { categoryName, description, status } = req.body;
    const updates = {};

    if (categoryName !== undefined) {
      if (!categoryName.trim()) {
        return res.status(400).json({
          message: "Category name cannot be empty",
        });
      }
      updates.categoryName = categoryName.trim();
    }

    if (description !== undefined) {
      updates.description = description.trim();
    }

    if (status !== undefined) {
      if (!["active", "inactive"].includes(status)) {
        return res.status(400).json({
          message: "Invalid category status",
        });
      }
      updates.status = status;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "Please provide valid fields to update",
      });
    }

    const category = await ExpenseCategory.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!category) {
      return res.status(404).json({
        message: "Expense category not found",
      });
    }

    return res.status(200).json({
      message: "Expense category updated successfully",
      category,
    });
  } catch (error) {
    console.error("Update expense category error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Expense category already exists",
      });
    }

    return res.status(500).json({
      message: "Failed to update expense category",
      error: error.message,
    });
  }
};

// 5. Delete Expense Category
export const deleteExpenseCategory = async (req, res) => {
  try {
    const category = await ExpenseCategory.findByIdAndDelete(req.params.id);

    if (!category) {
      return res.status(404).json({
        message: "Expense category not found",
      });
    }

    return res.status(200).json({
      message: "Expense category deleted successfully",
      category,
    });
  } catch (error) {
    console.error("Delete expense category error:", error);

    return res.status(500).json({
      message: "Failed to delete expense category",
      error: error.message,
    });
  }
};
// 6. Archive Expense Category
export const archiveExpenseCategory = async (req, res) => {
  try {
    const category = await ExpenseCategory.findByIdAndUpdate(
      req.params.id,
      { status: "inactive" },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!category) {
      return res.status(404).json({
        message: "Expense category not found",
      });
    }

    return res.status(200).json({
      message: "Expense category archived successfully",
      category,
    });
  } catch (error) {
    console.error("Archive expense category error:", error);

    return res.status(500).json({
      message: "Failed to archive expense category",
      error: error.message,
    });
  }
};

// 7. Activate Expense Category
export const activateExpenseCategory = async (req, res) => {
  try {
    const category = await ExpenseCategory.findByIdAndUpdate(
      req.params.id,
      { status: "active" },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!category) {
      return res.status(404).json({
        message: "Expense category not found",
      });
    }

    return res.status(200).json({
      message: "Expense category activated successfully",
      category,
    });
  } catch (error) {
    console.error("Activate expense category error:", error);

    return res.status(500).json({
      message: "Failed to activate expense category",
      error: error.message,
    });
  }
};