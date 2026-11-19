import DonationAllocation from '../models/DonationAllocation.js';
import Donation from '../models/Donation.js';
import Program from '../models/Program.js';
import generateAllocationId from '../utils/generateAllocationId.js';


export const createAllocation = async (req, res) => {
  try {
    const {
      donationId,
      programId,
      allocatedAmount,
      purpose,
      notes,
      allocationDate
    } = req.body;

    if (!donationId || !programId || allocatedAmount === undefined) {
      return res.status(400).json({
        message: 'Donation ID, Program ID and allocated amount are required'
      });
    }

    const amount = Number(allocatedAmount);

    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({
        message: 'Allocated amount must be greater than zero'
      });
    }

    let parsedDate;

    if (allocationDate !== undefined) {
      parsedDate = new Date(allocationDate);

      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          message: 'Invalid allocation date'
        });
      }
    }

    const donation = await Donation.findById(donationId);

    if (!donation || donation.status !== 'active') {
      return res.status(400).json({
        message: 'Donation not found or inactive'
      });
    }

    const program = await Program.findOne({ programId });

    if (!program || program.status === 'archived') {
      return res.status(404).json({
        message: 'Program not found or archived'
      });
    }

    const existing = await DonationAllocation.aggregate([
      {
        $match: {
          donation: donation._id,
          status: 'active'
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$allocatedAmount' }
        }
      }
    ]);

    const donationTotal = existing[0]?.total || 0;
    const remainingDonation = donation.amount - donationTotal;

    if (amount > remainingDonation) {
      return res.status(400).json({
        message: 'Allocation exceeds available donation balance',
        donationAmount: donation.amount,
        alreadyAllocated: donationTotal,
        remainingAmount: remainingDonation
      });
    }

    const programTotal = await DonationAllocation.aggregate([
      {
        $match: {
          program: program._id,
          status: 'active'
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$allocatedAmount' }
        }
      }
    ]);

    const alreadyAllocated = programTotal[0]?.total || 0;

    if (alreadyAllocated + amount > program.budget) {
      return res.status(400).json({
        message: 'Allocation exceeds program budget',
        programBudget: program.budget,
        alreadyAllocated,
        remainingBudget: program.budget - alreadyAllocated
      });
    }

    const allocationId = await generateAllocationId();

    const allocation = await DonationAllocation.create({
      allocationId,
      donation: donation._id,
      program: program._id,
      allocatedAmount: amount,
      purpose,
      notes,
      ...(parsedDate && { allocationDate: parsedDate }),
      allocatedBy: req.user._id
    });

    const updatedTotal = alreadyAllocated + amount;

    program.allocatedAmount = updatedTotal;
    await program.save();

    const populatedAllocation = await DonationAllocation.findById(
      allocation._id
    )
      .populate('donation', 'amount paymentMethod purpose donationDate')
      .populate('program', 'programId programName budget allocatedAmount')
      .populate('allocatedBy', 'fullName email');

    return res.status(201).json({
      message: 'Donation allocated to program successfully',
      allocation: populatedAllocation
    });

  } catch (error) {
    console.error('Create allocation error:', error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: 'Allocation ID already exists'
      });
    }

    return res.status(500).json({
      message: 'Failed to create donation allocation',
      error: error.message
    });
  }
};

export const getProgramAllocations = async (req, res) => {
  try {
    const { programId } = req.params;

    const {
      search = '',
      status = 'all',
      minAmount,
      maxAmount,
      dateFrom,
      dateTo,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      page = 1,
      limit = 10
    } = req.query;

    const program = await Program.findOne({ programId });

    if (!program) {
      return res.status(404).json({
        message: 'Program not found'
      });
    }

    // Validate pagination
    const currentPage = Number(page);
    const pageLimit = Number(limit);

    if (
      !Number.isInteger(currentPage) ||
      currentPage < 1 ||
      !Number.isInteger(pageLimit) ||
      pageLimit < 1 ||
      pageLimit > 100
    ) {
      return res.status(400).json({
        message: 'Page must be positive and limit must be between 1 and 100'
      });
    }

    // Validate status
    if (!['all', 'active', 'archived'].includes(status)) {
      return res.status(400).json({
        message: 'Invalid status filter'
      });
    }

    // Validate amount filters
    const min = minAmount === undefined ? undefined : Number(minAmount);
    const max = maxAmount === undefined ? undefined : Number(maxAmount);

    if (
      (min !== undefined && (!Number.isFinite(min) || min < 0)) ||
      (max !== undefined && (!Number.isFinite(max) || max < 0)) ||
      (min !== undefined && max !== undefined && min > max)
    ) {
      return res.status(400).json({
        message: 'Invalid amount range'
      });
    }

    // Validate date filters
    const from = dateFrom ? new Date(dateFrom) : undefined;
    const to = dateTo ? new Date(dateTo) : undefined;

    if (
      (from && Number.isNaN(from.getTime())) ||
      (to && Number.isNaN(to.getTime())) ||
      (from && to && from > to)
    ) {
      return res.status(400).json({
        message: 'Invalid date range'
      });
    }

    // Validate sorting
    const allowedSortFields = [
      'allocationDate',
      'allocatedAmount',
      'createdAt'
    ];

    if (!allowedSortFields.includes(sortBy)) {
      return res.status(400).json({
        message: 'Invalid sort field'
      });
    }

    if (!['asc', 'desc'].includes(sortOrder)) {
      return res.status(400).json({
        message: 'Invalid sort order'
      });
    }

    const filter = {
      program: program._id
    };

    if (status !== 'all') {
      filter.status = status;
    }

    if (min !== undefined || max !== undefined) {
      filter.allocatedAmount = {};

      if (min !== undefined) filter.allocatedAmount.$gte = min;
      if (max !== undefined) filter.allocatedAmount.$lte = max;
    }

    if (from || to) {
      filter.allocationDate = {};

      if (from) filter.allocationDate.$gte = from;

      if (to) {
        to.setHours(23, 59, 59, 999);
        filter.allocationDate.$lte = to;
      }
    }

    if (search.trim()) {
      const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escapedSearch, 'i');

      filter.$or = [
        { allocationId: regex },
        { purpose: regex },
        { notes: regex }
      ];
    }

    const totalAllocations =
      await DonationAllocation.countDocuments(filter);

    const allocations = await DonationAllocation.find(filter)
      .populate('donation', 'amount paymentMethod purpose donationDate')
      .populate('program', 'programId programName budget allocatedAmount')
      .populate('allocatedBy', 'fullName email')
      .sort({
        [sortBy]: sortOrder === 'asc' ? 1 : -1,
        _id: 1
      })
      .skip((currentPage - 1) * pageLimit)
      .limit(pageLimit);

    const activeTotal = await DonationAllocation.aggregate([
      {
        $match: {
          program: program._id,
          status: 'active'
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$allocatedAmount' }
        }
      }
    ]);

    return res.status(200).json({
      programId: program.programId,
      programName: program.programName,
      totalAllocations,
      totalAllocatedAmount: activeTotal[0]?.total || 0,
      currentPage,
      totalPages: Math.ceil(totalAllocations / pageLimit),
      limit: pageLimit,
      allocations
    });

  } catch (error) {
    console.error('Get allocations error:', error);

    return res.status(500).json({
      message: 'Failed to fetch program allocations',
      error: error.message
    });
  }
};

export const getAllocationById = async (req, res) => {
  try {
    const { allocationId } = req.params;

    const allocation = await DonationAllocation.findOne({
      allocationId
    })
      .populate('donation', 'amount paymentMethod purpose donationDate')
      .populate('program', 'programId programName budget allocatedAmount')
      .populate('allocatedBy', 'fullName email');

    if (!allocation) {
      return res.status(404).json({
        message: 'Donation allocation not found'
      });
    }

    return res.status(200).json({
      message: 'Allocation details fetched successfully',
      allocation
    });

  } catch (error) {
    console.error('Get allocation error:', error);

    return res.status(500).json({
      message: 'Failed to fetch allocation details',
      error: error.message
    });
  }
};

export const updateAllocation = async (req, res) => {
  try {
    const { allocationId } = req.params;
    const { allocatedAmount, purpose, notes, allocationDate } = req.body;

    const allocation = await DonationAllocation.findOne({
      allocationId,
      status: 'active'
    });

    if (!allocation) {
      return res.status(404).json({
        message: 'Active donation allocation not found'
      });
    }

    const newAmount =
      allocatedAmount !== undefined
        ? Number(allocatedAmount)
        : allocation.allocatedAmount;

    if (!Number.isFinite(newAmount) || newAmount <= 0) {
      return res.status(400).json({
        message: 'Allocated amount must be greater than zero'
      });
    }

    let parsedDate;

    if (allocationDate !== undefined) {
      parsedDate = new Date(allocationDate);

      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          message: 'Invalid allocation date'
        });
      }
    }

    const donation = await Donation.findById(allocation.donation);
    const program = await Program.findById(allocation.program);

    if (!donation || !program) {
      return res.status(404).json({
        message: 'Related donation or program not found'
      });
    }

    if (donation.status !== 'active' || program.status === 'archived') {
      return res.status(400).json({
        message: 'Related donation or program is inactive'
      });
    }

    const otherDonation = await DonationAllocation.aggregate([
      {
        $match: {
          donation: donation._id,
          status: 'active',
          _id: { $ne: allocation._id }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$allocatedAmount' }
        }
      }
    ]);

    const otherDonationTotal = otherDonation[0]?.total || 0;

    if (otherDonationTotal + newAmount > donation.amount) {
      return res.status(400).json({
        message: 'Update exceeds available donation balance',
        donationAmount: donation.amount,
        alreadyAllocated: otherDonationTotal,
        remainingAmount: donation.amount - otherDonationTotal
      });
    }

    const otherProgram = await DonationAllocation.aggregate([
      {
        $match: {
          program: program._id,
          status: 'active',
          _id: { $ne: allocation._id }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$allocatedAmount' }
        }
      }
    ]);

    const otherProgramTotal = otherProgram[0]?.total || 0;

    if (otherProgramTotal + newAmount > program.budget) {
      return res.status(400).json({
        message: 'Update exceeds program budget',
        programBudget: program.budget,
        alreadyAllocated: otherProgramTotal,
        remainingBudget: program.budget - otherProgramTotal
      });
    }

    allocation.allocatedAmount = newAmount;

    if (purpose !== undefined) allocation.purpose = purpose;
    if (notes !== undefined) allocation.notes = notes;
    if (parsedDate) allocation.allocationDate = parsedDate;

    await allocation.save();

    program.allocatedAmount = otherProgramTotal + newAmount;
    await program.save();

    const updatedAllocation = await DonationAllocation.findById(
      allocation._id
    )
      .populate('donation', 'amount paymentMethod purpose donationDate')
      .populate('program', 'programId programName budget allocatedAmount')
      .populate('allocatedBy', 'fullName email');

    return res.status(200).json({
      message: 'Donation allocation updated successfully',
      allocation: updatedAllocation
    });

  } catch (error) {
    console.error('Update allocation error:', error);

    return res.status(500).json({
      message: 'Failed to update donation allocation',
      error: error.message
    });
  }
};


export const archiveAllocation = async (req, res) => {
  try {
    const { allocationId } = req.params;

    const allocation = await DonationAllocation.findOne({
      allocationId,
      status: 'active'
    });

    if (!allocation) {
      return res.status(404).json({
        message: 'Active donation allocation not found'
      });
    }

    const program = await Program.findById(allocation.program);

    if (!program) {
      return res.status(404).json({
        message: 'Related program not found'
      });
    }

    allocation.status = 'archived';
    await allocation.save();

    const activeTotal = await DonationAllocation.aggregate([
      {
        $match: {
          program: program._id,
          status: 'active'
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$allocatedAmount' }
        }
      }
    ]);

    program.allocatedAmount = activeTotal[0]?.total || 0;
    await program.save();

    return res.status(200).json({
      message: 'Donation allocation archived successfully',
      allocationId: allocation.allocationId,
      status: allocation.status,
      programAllocatedAmount: program.allocatedAmount
    });

  } catch (error) {
    console.error('Archive allocation error:', error);

    return res.status(500).json({
      message: 'Failed to archive donation allocation',
      error: error.message
    });
  }
};


export const restoreAllocation = async (req, res) => {
  try {
    const { allocationId } = req.params;

    const allocation = await DonationAllocation.findOne({
      allocationId,
      status: 'archived'
    });

    if (!allocation) {
      return res.status(404).json({
        message: 'Archived donation allocation not found'
      });
    }

    const donation = await Donation.findById(allocation.donation);
    const program = await Program.findById(allocation.program);

    if (!donation || !program || program.status === 'archived') {
      return res.status(400).json({
        message: 'Related donation or program is unavailable'
      });
    }

    if (donation.status !== 'active') {
      return res.status(400).json({
        message: 'Cannot restore allocation because donation is inactive'
      });
    }

    const donationAllocations = await DonationAllocation.aggregate([
      {
        $match: {
          donation: donation._id,
          status: 'active'
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$allocatedAmount' }
        }
      }
    ]);

    const donationTotal = donationAllocations[0]?.total || 0;

    if (donationTotal + allocation.allocatedAmount > donation.amount) {
      return res.status(400).json({
        message: 'Cannot restore: donation balance is insufficient',
        remainingAmount: donation.amount - donationTotal
      });
    }

    const programAllocations = await DonationAllocation.aggregate([
      {
        $match: {
          program: program._id,
          status: 'active'
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$allocatedAmount' }
        }
      }
    ]);

    const programTotal = programAllocations[0]?.total || 0;

    if (programTotal + allocation.allocatedAmount > program.budget) {
      return res.status(400).json({
        message: 'Cannot restore: program budget is insufficient',
        remainingBudget: program.budget - programTotal
      });
    }

    allocation.status = 'active';
    await allocation.save();

    program.allocatedAmount = programTotal + allocation.allocatedAmount;
    await program.save();

    return res.status(200).json({
      message: 'Donation allocation restored successfully',
      allocationId: allocation.allocationId,
      status: allocation.status,
      programAllocatedAmount: program.allocatedAmount
    });

  } catch (error) {
    console.error('Restore allocation error:', error);

    return res.status(500).json({
      message: 'Failed to restore donation allocation',
      error: error.message
    });
  }
};
