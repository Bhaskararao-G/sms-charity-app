

import User from "../models/User.js";
import DashboardActivity from "../models/DashboardActivity.js";
import Donation from "../models/Donation.js";
import DonationAllocation from "../models/DonationAllocation.js";
import Program from "../models/Program.js";
import ProgramBeneficiary from "../models/ProgramBeneficiary.js";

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
    ]);

    const totalUsers = totalAdmins + totalMembers;
    const totalDonations = donationResult[0]?.totalDonations || 0;
    const amountUsed = allocationResult[0]?.totalUsed || 0;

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
        totalBeneficiaries,
        completedPrograms,
        pendingPrograms,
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
