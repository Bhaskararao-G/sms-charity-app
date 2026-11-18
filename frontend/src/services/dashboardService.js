import { getDashboardToday } from "./dashboardDates";

export const DASHBOARD_USES_MOCK_DATA = true;

// Each sample row carries activity recorded on that date for each metric.
function getMockActivity() {
  const today = getDashboardToday();
  const monthStart = `${today.slice(0, 7)}-01`;
  const previousMonthEnd = new Date(`${monthStart}T00:00:00Z`);
  previousMonthEnd.setUTCDate(0);
  const previousYear = Number(today.slice(0, 4)) - 1;

  return [
    {
      date: today,
      admins: 0, members: 1, donated: 8000, allocated: 12000,
      programs: 1, completed: 0, pending: 1, beneficiaries: 8,
    },
    {
      date: monthStart,
      admins: 1, members: 16, donated: 52000, allocated: 29500,
      programs: 3, completed: 2, pending: 1, beneficiaries: 76,
    },
    {
      date: previousMonthEnd.toISOString().slice(0, 10),
      admins: 1, members: 37, donated: 90000, allocated: 63000,
      programs: 5, completed: 3, pending: 1, beneficiaries: 120,
    },
    {
      date: `${previousYear}-12-31`,
      admins: 2, members: 74, donated: 135000, allocated: 82000,
      programs: 9, completed: 6, pending: 2, beneficiaries: 160,
    },
  ];
}

// Replace this mock implementation once GET /api/dashboard/stats accepts dateFrom and dateTo.
export async function getDashboardStats({ dateFrom, dateTo } = {}) {
  const totals = {
    admins: 0, members: 0, donated: 0, allocated: 0,
    programs: 0, completed: 0, pending: 0, beneficiaries: 0,
  };

  for (const activity of getMockActivity()) {
    if ((dateFrom && activity.date < dateFrom) || (dateTo && activity.date > dateTo)) continue;

    for (const metric of Object.keys(totals)) {
      totals[metric] += activity[metric];
    }
  }

  return {
    message: "Dashboard statistics fetched successfully",
    users: {
      totalUsers: totals.admins + totals.members,
      totalAdmins: totals.admins,
      totalMembers: totals.members,
    },
    donations: {
      totalDonations: totals.donated,
      amountUsed: totals.allocated,
      balanceAmount: totals.donated - totals.allocated,
    },
    programs: {
      totalPrograms: totals.programs,
      totalBeneficiaries: totals.beneficiaries,
      completedPrograms: totals.completed,
      pendingPrograms: totals.pending,
    },
  };
}
