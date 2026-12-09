import mongoose from "mongoose";
import ExpenseTracker from "../models/ExpenseTracker.js";
import ExpenseCategory from "../models/ExpenseCategory.js";
import Program from "../models/Program.js";
import ProgramBeneficiary from "../models/ProgramBeneficiary.js";
import { recordDashboardActivity } from "../utils/dashboardActivity.js";
// Escape special characters in search text.
const escapeRegex = (value = "") =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const populateExpense = (query) =>
  query
    .populate("category", "categoryName")
    .populate("createdBy", "name email");

// Create Manual Expense
export const createExpense = async (req, res) => {
  try {
    const { category, amount, date, paymentMethod, description } = req.body;

    if (!category || amount === undefined || !date || !paymentMethod) {
      return res.status(400).json({
        message: "Category, amount, date and payment method are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(category)) {
      return res.status(400).json({
        message: "Invalid expense category",
      });
    }

    if (!Number.isFinite(Number(amount)) || Number(amount) < 0) {
      return res.status(400).json({
        message: "Amount must be a valid non-negative number",
      });
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        message: "Invalid expense date",
      });
    }

    const categoryExists = await ExpenseCategory.findOne({
      _id: category,
      status: "active",
    });

    if (!categoryExists) {
      return res.status(400).json({
        message: "Invalid or inactive expense category",
      });
    }

    const expense = await ExpenseTracker.create({
      category,
      amount: Number(amount),
      date: parsedDate,
      paymentMethod,
      description: description || "",
      createdBy: req.user._id,
    });
    await recordDashboardActivity({
      type: "expense.created",
      recordId: expense._id.toString(),
      name: categoryExists.categoryName,
      code: "Expense",
      amount: expense.amount,
      actor: req.user._id,
    });
    const populatedExpense = await populateExpense(
      ExpenseTracker.findById(expense._id),
    );

    return res.status(201).json({
      message: "Expense created successfully",
      expense: populatedExpense,
    });
  } catch (error) {
    console.error("Create expense error:", error);
    return res.status(500).json({
      message: "Failed to create expense",
      error: error.message,
    });
  }
};

// Get Manual Expenses + Closed Program Expenses
export const getExpenses = async (req, res) => {
  try {
    const {
      q = "",
      category = "",
      sourceType = "all",
      status = "",
      paymentMethod = "",
      dateFrom = "",
      dateTo = "",
      page = 1,
      limit = 10,
    } = req.query;

    const currentPage = Math.max(1, parseInt(page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const search = q.trim();
    const regex = search ? new RegExp(escapeRegex(search), "i") : null;

    // 1. Fetch manual expenses.
    const manualFilter = {};

    if (status && ["active", "archived"].includes(status)) {
      manualFilter.status = status;
    }

    if (category && mongoose.Types.ObjectId.isValid(category)) {
      manualFilter.category = category;
    }

    if (paymentMethod) {
      manualFilter.paymentMethod = paymentMethod;
    }

    if (dateFrom || dateTo) {
      manualFilter.date = {};

      if (dateFrom) {
        const from = new Date(dateFrom);
        if (!Number.isNaN(from.getTime())) {
          manualFilter.date.$gte = from;
        }
      }

      if (dateTo) {
        const to = new Date(dateTo);
        if (!Number.isNaN(to.getTime())) {
          to.setHours(23, 59, 59, 999);
          manualFilter.date.$lte = to;
        }
      }
    }

    if (regex) {
      const matchingCategories = await ExpenseCategory.find({
        categoryName: regex,
      }).select("_id");

      manualFilter.$or = [
        { description: regex },
        { paymentMethod: regex },
        { _id: mongoose.Types.ObjectId.isValid(search) ? search : null },
        { category: { $in: matchingCategories.map((item) => item._id) } },
      ];
    }

    const manualExpenses =
      sourceType === "program"
        ? []
        : await populateExpense(
            ExpenseTracker.find(manualFilter).sort({ date: -1 }),
          );

    const manualRows = manualExpenses.map((expense) => ({
      _id: expense._id,
      rowType: "manual",
      sourceType: "manual",
      category: expense.category,
      categoryName: expense.category?.categoryName || "",
      description: expense.description || "",
      amount: expense.amount,
      date: expense.date,
      paymentMethod: expense.paymentMethod,
      status: expense.status,
      createdBy: expense.createdBy,
      createdAt: expense.createdAt,
      canEdit: true,
      canDelete: true,
      canArchive: true,
    }));

    // 2. Fetch closed programs and calculate actual handover totals.
    let programRows = [];

    if (sourceType !== "manual" && (!status || status === "active")) {
      const programFilter = {
        workflowState: "closed",
      };

      if (regex) {
        programFilter.$or = [{ programName: regex }, { programId: regex }];
      }

      const programs = await Program.find(programFilter)
        .select("_id programId programName endDate updatedAt createdBy")
        .populate("createdBy", "name email")
        .sort({ endDate: -1, updatedAt: -1 });

      if (programs.length) {
        const programIds = programs.map((program) => program._id);

        const handovers = await ProgramBeneficiary.aggregate([
          {
            $match: {
              program: { $in: programIds },
              "handover.amount": { $exists: true },
            },
          },
          {
            $group: {
              _id: "$program",
              totalAmount: { $sum: "$handover.amount" },
              methods: { $addToSet: "$handover.method" },
              lastHandoverDate: { $max: "$handover.handedOverAt" },
              handoverCount: { $sum: 1 },
            },
          },
        ]);

        const handoverMap = new Map(
          handovers.map((item) => [String(item._id), item]),
        );

        programRows = programs
          .map((program) => {
            const totals = handoverMap.get(String(program._id));

            // Only show programs that actually have a disbursed amount.
            if (!totals || totals.totalAmount <= 0) {
              return null;
            }

            const methods = (totals.methods || []).filter(Boolean);
            const displayMethod =
              methods.length === 1 ? methods[0] : "Multiple";

            return {
              _id: `program-${program._id}`,
              programId: program.programId,
              program: program._id,
              rowType: "program",
              sourceType: "program",
              category: null,
              categoryName: "Program",
              description: program.programName,
              amount: totals.totalAmount,
              date:
                program.endDate || totals.lastHandoverDate || program.updatedAt,
              paymentMethod: displayMethod,
              status: "active",
              createdBy: program.createdBy,
              handoverCount: totals.handoverCount,
              canEdit: false,
              canDelete: false,
              canArchive: false,
            };
          })
          .filter(Boolean);

        if (paymentMethod) {
          programRows = programRows.filter(
            (row) => row.paymentMethod === paymentMethod,
          );
        }

        if (dateFrom) {
          const from = new Date(dateFrom);
          if (!Number.isNaN(from.getTime())) {
            programRows = programRows.filter(
              (row) => new Date(row.date) >= from,
            );
          }
        }

        if (dateTo) {
          const to = new Date(dateTo);
          if (!Number.isNaN(to.getTime())) {
            to.setHours(23, 59, 59, 999);
            programRows = programRows.filter((row) => new Date(row.date) <= to);
          }
        }
      }
    }

    // 3. Combine, sort and paginate both types.
    const combinedRows = [...manualRows, ...programRows];

    combinedRows.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );

    const totalExpenses = combinedRows.length;
    const totalPages = Math.ceil(totalExpenses / pageSize);
    const startIndex = (currentPage - 1) * pageSize;
    const expenses = combinedRows.slice(startIndex, startIndex + pageSize);

    const summary = {
      // Active manual expenses + closed program expenses only
      totalAmount: [
        ...manualRows.filter((item) => item.status === "active"),
        ...programRows,
      ].reduce((sum, item) => sum + Number(item.amount || 0), 0),

      // Active manual expense amount only
      manualAmount: manualRows
        .filter((item) => item.status === "active")
        .reduce((sum, item) => sum + Number(item.amount || 0), 0),

      // Closed program expense amount
      programAmount: programRows.reduce(
        (sum, item) => sum + Number(item.amount || 0),
        0,
      ),

      // Counts
      manualCount: manualRows.filter((item) => item.status === "active").length,

      programCount: programRows.length,
    };

    return res.status(200).json({
      message: "Expenses fetched successfully",
      expenses,
      totalExpenses,
      currentPage,
      totalPages,
      limit: pageSize,
      summary,
    });
  } catch (error) {
    console.error("Get expenses error:", error);
    return res.status(500).json({
      message: "Failed to fetch expenses",
      error: error.message,
    });
  }
};

// Get Expense By ID - Manual records only.
export const getExpenseById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid expense ID" });
    }

    const expense = await populateExpense(
      ExpenseTracker.findById(req.params.id),
    );

    if (!expense) {
      return res.status(404).json({
        message: "Expense not found",
      });
    }

    return res.status(200).json({ expense });
  } catch (error) {
    console.error("Get expense error:", error);
    return res.status(500).json({ message: error.message });
  }
};

// Update Manual Expense
export const updateExpense = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid expense ID" });
    }

    const expense = await ExpenseTracker.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({ message: "Expense not found" });
    }

    const { category, amount, date, paymentMethod, description } = req.body;

    if (category !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(category)) {
        return res.status(400).json({ message: "Invalid expense category" });
      }

      const categoryExists = await ExpenseCategory.findOne({
        _id: category,
        status: "active",
      });

      if (!categoryExists) {
        return res.status(400).json({
          message: "Invalid or inactive expense category",
        });
      }

      expense.category = category;
    }

    if (amount !== undefined) {
      if (!Number.isFinite(Number(amount)) || Number(amount) < 0) {
        return res.status(400).json({
          message: "Amount must be a valid non-negative number",
        });
      }
      expense.amount = Number(amount);
    }

    if (date !== undefined) {
      const parsedDate = new Date(date);
      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({ message: "Invalid expense date" });
      }
      expense.date = parsedDate;
    }

    if (paymentMethod !== undefined) expense.paymentMethod = paymentMethod;
    if (description !== undefined) expense.description = description;

    await expense.save();
    await recordDashboardActivity({
      type: "expense.updated",
      recordId: expense._id.toString(),
      name: "Expense",
      code: "Expense",
      amount: expense.amount,
      actor: req.user._id,
    });

    const updatedExpense = await populateExpense(
      ExpenseTracker.findById(expense._id),
    );

    return res.status(200).json({
      message: "Expense updated successfully",
      expense: updatedExpense,
    });
  } catch (error) {
    console.error("Update expense error:", error);
    return res.status(500).json({ message: error.message });
  }
};

// Delete Manual Expense
export const deleteExpense = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid expense ID" });
    }

    const expense = await ExpenseTracker.findByIdAndDelete(req.params.id);

    if (!expense) {
      return res.status(404).json({
        message: "Expense not found",
      });
    }
    await recordDashboardActivity({
      type: "expense.deleted",
      recordId: expense._id.toString(),
      name: "Expense",
      code: "Expense",
      amount: expense.amount,
      actor: req.user._id,
    });

    return res.status(200).json({
      message: "Expense deleted successfully",
    });
  } catch (error) {
    console.error("Delete expense error:", error);
    return res.status(500).json({ message: error.message });
  }
};

// Archive Manual Expense
export const archiveExpense = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid expense ID" });
    }

    const expense = await ExpenseTracker.findByIdAndUpdate(
      req.params.id,
      { status: "archived" },
      { new: true, runValidators: true },
    );

    if (!expense) {
      return res.status(404).json({
        message: "Expense not found",
      });
    }
    await recordDashboardActivity({
      type: "expense.archived",
      recordId: expense._id.toString(),
      name: "Expense",
      code: "Expense",
      amount: expense.amount,
      actor: req.user._id,
    });

    return res.status(200).json({
      message: "Expense archived successfully",
      expense,
    });
  } catch (error) {
    console.error("Archive expense error:", error);
    return res.status(500).json({ message: error.message });
  }
};

// Activate Manual Expense
export const activateExpense = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid expense ID" });
    }

    const expense = await ExpenseTracker.findByIdAndUpdate(
      req.params.id,
      { status: "active" },
      { new: true, runValidators: true },
    );

    if (!expense) {
      return res.status(404).json({
        message: "Expense not found",
      });
    }
    await recordDashboardActivity({
      type: "expense.activated",
      recordId: expense._id.toString(),
      name: "Expense",
      code: "Expense",
      amount: expense.amount,
      actor: req.user._id,
    });

    return res.status(200).json({
      message: "Expense activated successfully",
      expense,
    });
  } catch (error) {
    console.error("Activate expense error:", error);
    return res.status(500).json({ message: error.message });
  }
};
