import mongoose from 'mongoose';
import DonationAllocation from '../models/DonationAllocation.js';
import Program from '../models/Program.js';
import generateAllocationId from '../utils/generateAllocationId.js';
import { activeAllocationTotal, lockDonationFunding } from '../utils/donationFunding.js';

function allocationError(status, message, details = {}) {
  throw Object.assign(new Error(message), { status, details });
}

function allocationAmount(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount < 1) allocationError(400, 'Allocated amount must be at least one');
  return amount;
}

function allocationDate(value) {
  if (value === undefined) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) allocationError(400, 'Invalid allocation date');
  return date;
}

function checkAllocationProgram(program) {
  if (!program) allocationError(404, 'Program not found');
  if (program.workflowState) allocationError(409, 'Manage allocations from the program workflow');
  if (program.status === 'archived') allocationError(400, 'Program is archived');
}

async function checkAvailableFunds(donation, program, amount, exclude, session) {
  if (donation?.status !== 'active') allocationError(400, 'Donation not found or inactive');
  const excluded = exclude ? { _id: { $ne: exclude } } : {};
  const donationTotal = await activeAllocationTotal({ donation: donation._id, ...excluded }, session);
  const programTotal = await activeAllocationTotal({ program: program._id, ...excluded }, session);
  if (Math.round((donationTotal + amount) * 100) > Math.round(donation.amount * 100)) {
    allocationError(400, 'Allocation exceeds available donation balance', {
      donationAmount: donation.amount, alreadyAllocated: donationTotal, remainingAmount: donation.amount - donationTotal,
    });
  }
  if (Math.round((programTotal + amount) * 100) > Math.round(program.budget * 100)) {
    allocationError(400, 'Allocation exceeds program budget', {
      programBudget: program.budget, alreadyAllocated: programTotal, remainingBudget: program.budget - programTotal,
    });
  }
  return programTotal + amount;
}

function populateAllocation(id, session) {
  return DonationAllocation.findById(id).session(session)
    .populate('donation', 'amount paymentMethod purpose donationDate')
    .populate('program', 'programId programName budget allocatedAmount')
    .populate('allocatedBy', 'fullName email');
}

function allocationMutation(status, mutate) {
  return async (req, res) => {
    try {
      const result = await mongoose.connection.transaction((session) => mutate(req, session));
      return res.status(status).json(result);
    } catch (error) {
      if (error.status) return res.status(error.status).json({ message: error.message, ...error.details });
      if (['CastError', 'ValidationError'].includes(error.name)) return res.status(400).json({ message: error.message });
      if (error.code === 11000) return res.status(409).json({ message: 'Allocation ID already exists' });
      console.error('Donation allocation update:', error);
      return res.status(500).json({ message: 'Failed to save donation allocation' });
    }
  };
}

export const createAllocation = allocationMutation(201, async (req, session) => {
  const { donationId, programId, allocatedAmount, purpose, notes, allocationDate: date } = req.body;
  if (!donationId || !programId) allocationError(400, 'Donation ID and Program ID are required');
  const amount = allocationAmount(allocatedAmount);
  const parsedDate = allocationDate(date);
  const program = await Program.findOne({ programId }).session(session);
  checkAllocationProgram(program);
  const donation = await lockDonationFunding(donationId, session);
  program.allocatedAmount = await checkAvailableFunds(donation, program, amount, null, session);
  const allocationId = await generateAllocationId(session);
  const allocation = new DonationAllocation({
    allocationId, donation: donation._id, program: program._id, allocatedAmount: amount,
    purpose, notes, allocationDate: parsedDate, allocatedBy: req.user._id,
  });
  await allocation.save({ session });
  await program.save({ session });
  return { message: 'Donation allocated to program successfully', allocation: await populateAllocation(allocation._id, session) };
});

function editAllocation(action) {
  return allocationMutation(200, async (req, session) => {
    const status = action === 'restore' ? 'archived' : 'active';
    const allocation = await DonationAllocation.findOne({ allocationId: req.params.allocationId, status }).session(session);
    if (!allocation) allocationError(404, `No ${status} donation allocation found`);
    const program = await Program.findById(allocation.program).session(session);
    checkAllocationProgram(program);
    const donation = await lockDonationFunding(allocation.donation, session);
    if (action === 'archive') {
      allocation.status = 'archived';
      await allocation.save({ session });
      program.allocatedAmount = await activeAllocationTotal({ program: program._id }, session);
    } else {
      const { allocatedAmount, purpose, notes, allocationDate: date } = req.body ?? {};
      const amount = allocatedAmount === undefined || action === 'restore'
        ? allocation.allocatedAmount : allocationAmount(allocatedAmount);
      program.allocatedAmount = await checkAvailableFunds(donation, program, amount, allocation._id, session);
      if (action === 'update') {
        allocation.allocatedAmount = amount;
        if (purpose !== undefined) allocation.purpose = purpose;
        if (notes !== undefined) allocation.notes = notes;
        if (date !== undefined) allocation.allocationDate = allocationDate(date);
      }
      allocation.status = 'active';
      await allocation.save({ session });
    }
    await program.save({ session });

    const messages = {
      update: 'Donation allocation updated successfully',
      archive: 'Donation allocation archived successfully',
      restore: 'Donation allocation restored successfully',
    };
    return action === 'update'
      ? { message: messages[action], allocation: await populateAllocation(allocation._id, session) }
      : { message: messages[action], allocationId: allocation.allocationId, status: allocation.status, programAllocatedAmount: program.allocatedAmount };
  });
}

export const updateAllocation = editAllocation('update');
export const archiveAllocation = editAllocation('archive');
export const restoreAllocation = editAllocation('restore');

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
