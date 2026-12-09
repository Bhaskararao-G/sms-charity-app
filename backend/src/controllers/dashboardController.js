import User from "../models/User.js";
import DashboardActivity from "../models/DashboardActivity.js";
import Donation from "../models/Donation.js";
import DonationAllocation from "../models/DonationAllocation.js";
import Program from "../models/Program.js";
import ProgramBeneficiary from "../models/ProgramBeneficiary.js";
import ExpenseTracker from "../models/ExpenseTracker.js";
import ExpenseCategory from "../models/ExpenseCategory.js";
import BloodDonation from "../models/BloodDonation.js";
const IST_OFFSET_MINUTES = 330;

function getDateRange(dateFrom, dateTo) {
  const range = {};

  if (dateFrom) {
    const start = new Date(`${dateFrom}T00:00:00+05:30`);
    if (Number.isNaN(start.getTime())) {
      throw new Error("Invalid start date.");
    }
    range.$gte = start;
  }

  if (dateTo) {
    const end = new Date(`${dateTo}T23:59:59.999+05:30`);
    if (Number.isNaN(end.getTime())) {
      throw new Error("Invalid end date.");
    }
    range.$lte = end;
  }

  if (dateFrom && dateTo && dateFrom > dateTo) {
    throw new Error("Start date cannot be after end date.");
  }

  return Object.keys(range).length ? range : null;
}
const DEFAULT_EXPENSE_COLORS = [
  "#F59E0B",
  "#8B5CF6",
  "#EC4899",
  "#06B6D4",
  "#EF4444",
  "#84CC16",
  "#6366F1",
  "#14B8A6",
  "#D946EF",
  "#A3A3A3",
];

function getFallbackColor(index) {
  return DEFAULT_EXPENSE_COLORS[index % DEFAULT_EXPENSE_COLORS.length];
}

export const getDashboardStats = async (req, res) => {
  try {
    const { dateFrom, dateTo } = req.query;
    const dateRange = getDateRange(dateFrom, dateTo);

    const userFilter = {
      status: { $in: ["active", "archived"] },
    };

    const donationFilter = { status: "active" };
    const allocationFilter = { status: "active" };
    const programFilter = { status: { $ne: "archived" } };
    const beneficiaryFilter = { status: { $ne: "archived" } };

    if (dateRange) {
      userFilter.createdAt = dateRange;
      donationFilter.donationDate = dateRange;
      allocationFilter.allocationDate = dateRange;
      programFilter.createdAt = dateRange;
      beneficiaryFilter.createdAt = dateRange;
    }

    const [
      totalAdmins,
      totalMembers,
      donationResult,
      allocationResult,
      totalPrograms,
      completedPrograms,
      pendingPrograms,
      totalBeneficiaries,
      totalBloodBeneficiaries,
    ] = await Promise.all([
      User.countDocuments({ ...userFilter, role: "admin" }),
      User.countDocuments({ ...userFilter, role: "member" }),

      Donation.aggregate([
        { $match: donationFilter },
        {
          $group: {
            _id: null,
            totalDonations: { $sum: "$amount" },
          },
        },
      ]),

      DonationAllocation.aggregate([
        { $match: allocationFilter },
        {
          $group: {
            _id: null,
            totalUsed: { $sum: "$allocatedAmount" },
          },
        },
      ]),

      Program.countDocuments(programFilter),
      Program.countDocuments({
        ...programFilter,
        status: "completed",
      }),
      Program.countDocuments({
        ...programFilter,
        status: { $in: ["planned", "active"] },
      }),
      ProgramBeneficiary.countDocuments(beneficiaryFilter),
      BloodDonation.countDocuments({
  status: "active",
  ...(dateRange ? { donationDate: dateRange } : {}),
}),
    ]);

    const totalUsers = totalAdmins + totalMembers;
    const totalBeneficiariesCount =
  totalBeneficiaries + totalBloodBeneficiaries;
    const totalDonations = donationResult[0]?.totalDonations || 0;
    const amountUsed = allocationResult[0]?.totalUsed || 0;

    // 1. Active manual expenses grouped by category.
    const manualMatch = { status: "active" };

    if (dateRange) {
      manualMatch.date = dateRange;
    }

    const manualExpenseGroups = await ExpenseTracker.aggregate([
      { $match: manualMatch },
      {
        $group: {
          _id: "$category",
          amount: { $sum: "$amount" },
        },
      },
      {
        $lookup: {
          from: ExpenseCategory.collection.name,
          localField: "_id",
          foreignField: "_id",
          as: "categoryDetails",
        },
      },
      {
        $unwind: {
          path: "$categoryDetails",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          _id: 1,
          amount: 1,
          categoryName: {
            $ifNull: ["$categoryDetails.categoryName", "Other Expenses"],
          },
          color: "$categoryDetails.color",
        },
      },
      { $sort: { amount: -1 } },
    ]);

    const manualExpenseCategories = manualExpenseGroups.map(
      (item, index) => ({
        key: String(item._id),
        label: item.categoryName,
        amount: Number(item.amount || 0),
        color: item.color || getFallbackColor(index),
        type: "manual",
      })
    );

    // 2. Closed programs and actual beneficiary handovers only.
    const closedPrograms = await Program.find({
      workflowState: "closed",
    })
      .select("_id programName endDate updatedAt")
      .lean();

    let programExpense = 0;

    if (closedPrograms.length) {
      const programIds = closedPrograms.map((program) => program._id);

      const handovers = await ProgramBeneficiary.aggregate([
        {
          $match: {
            program: { $in: programIds },
            "handover.amount": { $exists: true, $gt: 0 },
          },
        },
        {
          $group: {
            _id: "$program",
            totalAmount: { $sum: "$handover.amount" },
            lastHandoverDate: { $max: "$handover.handedOverAt" },
          },
        },
      ]);

      const handoverMap = new Map(
        handovers.map((item) => [String(item._id), item])
      );

      for (const program of closedPrograms) {
        const handover = handoverMap.get(String(program._id));

        if (!handover || handover.totalAmount <= 0) continue;

        // Match the existing Expense Tracker date logic.
        const expenseDate =
          program.endDate ||
          handover.lastHandoverDate ||
          program.updatedAt;

        if (dateRange && expenseDate) {
          const date = new Date(expenseDate);

          if (
            (dateRange.$gte && date < dateRange.$gte) ||
            (dateRange.$lte && date > dateRange.$lte)
          ) {
            continue;
          }
        }

        programExpense += Number(handover.totalAmount || 0);
      }
    }

    // 3. Calculate totals without counting allocations as expenses.
    const manualExpenseTotal = manualExpenseCategories.reduce(
      (sum, item) => sum + item.amount,
      0
    );

    const totalExpenses = manualExpenseTotal + programExpense;
    const availableBalance = totalDonations - totalExpenses;

    const fundCategories = [
      ...manualExpenseCategories,
    ];

    if (programExpense > 0) {
      fundCategories.unshift({
        key: "program-expenses",
        label: "Program Expenses",
        amount: programExpense,
        color: "#3B82F6",
        type: "program",
      });
    }

    if (availableBalance > 0) {
      fundCategories.unshift({
        key: "available-balance",
        label: "Available Balance",
        amount: availableBalance,
        color: "#22C55E",
        type: "balance",
      });
    }

    return res.status(200).json({
      message: "Dashboard statistics fetched successfully",

      users: {
        totalUsers,
        totalAdmins,
        totalMembers,
      },

      donations: {
        totalDonations,
        amountUsed,
        balanceAmount: totalDonations - amountUsed,
      },

      programs: {
        totalPrograms,
        totalBeneficiaries: totalBeneficiariesCount,
        totalBloodDonations: totalBloodBeneficiaries,
        completedPrograms,
        pendingPrograms,
      },

      fundBreakdown: {
        totalDonations,
        totalExpenses,
        manualExpenseTotal,
        programExpense,
        availableBalance,
        categories: fundCategories,
      },
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);

    return res.status(400).json({
      message: "Failed to fetch dashboard statistics",
      error: error.message,
    });
  }
};

export const getDashboardActivities = async (req, res) => {
  const { limit = '10' } = req.query;
  if (typeof limit !== 'string' || !/^(?:[1-9]|[1-4][0-9]|50)$/.test(limit)) {
    return res.status(400).json({ message: 'limit must be between 1 and 50' });
  }

  try {
    const activities = await DashboardActivity.find()
      .sort({ occurredAt: -1, _id: -1 })
      .limit(Number(limit))
      .populate('actor', 'fullName')
      .lean();
    return res.json({ activities });
  } catch (error) {
    console.error('Dashboard activities:', error);
    return res.status(500).json({ message: 'Failed to fetch recent activities' });
  }
};
