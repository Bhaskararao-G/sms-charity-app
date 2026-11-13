
import User from '../models/User.js';
import Donation from '../models/Donation.js';
import DonationAllocation from '../models/DonationAllocation.js';
import Program from '../models/Program.js';
import ProgramBeneficiary from '../models/ProgramBeneficiary.js';

export const getDashboardStats = async (req, res) => {
  try {
    // 1. User statistics
    const totalAdmins = await User.countDocuments({ role: 'admin' });
const totalMembers = await User.countDocuments({ role: 'member' });

const totalUsers = totalAdmins + totalMembers;

    // 2. Donation statistics
    const donationResult = await Donation.aggregate([
      {
        $match: { status: 'active' }
      },
      {
        $group: {
          _id: null,
          totalDonations: { $sum: '$amount' }
        }
      }
    ]);

    const allocationResult = await DonationAllocation.aggregate([
      {
        $match: { status: 'active' }
      },
      {
        $group: {
          _id: null,
          totalUsed: { $sum: '$allocatedAmount' }
        }
      }
    ]);

    const totalDonations = donationResult[0]?.totalDonations || 0;
    const amountUsed = allocationResult[0]?.totalUsed || 0;
    const balanceAmount = totalDonations - amountUsed;

    // 3. Program statistics
    const totalPrograms = await Program.countDocuments({
      status: { $ne: 'archived' }
    });

    const completedPrograms = await Program.countDocuments({
      status: 'completed'
    });

    const pendingPrograms = await Program.countDocuments({
      status: { $in: ['planned', 'ongoing'] }
    });

    // 4. Beneficiary statistics
    const totalBeneficiaries = await ProgramBeneficiary.countDocuments({
      status: { $ne: 'archived' }
    });

    return res.status(200).json({
      message: 'Dashboard statistics fetched successfully',

      users: {
        totalUsers,
        totalAdmins,
        totalMembers
      },

      donations: {
        totalDonations,
        amountUsed,
        balanceAmount
      },

      programs: {
        totalPrograms,
        totalBeneficiaries,
        completedPrograms,
        pendingPrograms
      }
    });

  } catch (error) {
    console.error('Dashboard stats error:', error);

    return res.status(500).json({
      message: 'Failed to fetch dashboard statistics',
      error: error.message
    });
  }
};
