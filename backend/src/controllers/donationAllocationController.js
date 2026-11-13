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

    if (!donationId || !programId || !allocatedAmount) {
      return res.status(400).json({
        message: 'Donation ID, Program ID and allocated amount are required'
      });
    }

    if (!Number.isFinite(Number(allocatedAmount)) || Number(allocatedAmount) <= 0) {
      return res.status(400).json({
        message: 'Allocated amount must be greater than zero'
      });
    }

    const donation = await Donation.findById(donationId);

    if (!donation) {
      return res.status(404).json({
        message: 'Donation not found'
      });
    }
    if (donation.status !== 'active') {
  return res.status(400).json({
    message: 'Cannot allocate an archived donation'
  });
}

    const program = await Program.findOne({ programId });

    if (!program || program.status === 'archived') {
      return res.status(404).json({
        message: 'Program not found or archived'
      });
    }

    const existingAllocations = await DonationAllocation.aggregate([
      {
        $match: {
          donation: donation._id,
          status: 'active'
        }
      },
      {
        $group: {
          _id: null,
          totalAllocated: { $sum: '$allocatedAmount' }
        }
      }
    ]);

    const alreadyAllocated = existingAllocations[0]?.totalAllocated || 0;
    const remainingAmount = donation.amount - alreadyAllocated;

    if (Number(allocatedAmount) > remainingAmount) {
      return res.status(400).json({
        message: 'Allocation exceeds available donation balance',
        donationAmount: donation.amount,
        alreadyAllocated,
        remainingAmount
      });
    }

    const newProgramTotal =
      program.allocatedAmount + Number(allocatedAmount);

    if (newProgramTotal > program.budget) {
      return res.status(400).json({
        message: 'Allocation exceeds program budget',
        programBudget: program.budget,
        alreadyAllocated: program.allocatedAmount,
        remainingBudget: program.budget - program.allocatedAmount
      });
    }

    const allocationId = await generateAllocationId();

    const allocation = await DonationAllocation.create({
      allocationId,
      donation: donation._id,
      program: program._id,
      allocatedAmount: Number(allocatedAmount),
      purpose,
      notes,
      allocationDate,
      allocatedBy: req.user._id
    });

    program.allocatedAmount = newProgramTotal;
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

    return res.status(500).json({
      message: 'Failed to create donation allocation',
      error: error.message
    });
  }
};
export const getProgramAllocations = async (req, res) => {
  try {
    const { programId } = req.params;

    const program = await Program.findOne({ programId });

    if (!program) {
      return res.status(404).json({
        message: 'Program not found'
      });
    }

    const allocations = await DonationAllocation.find({
      program: program._id
    })
      .populate('donation', 'amount paymentMethod purpose donationDate')
      .populate('program', 'programId programName budget allocatedAmount')
      .populate('allocatedBy', 'fullName email')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      programId: program.programId,
      programName: program.programName,
      totalAllocations: allocations.length,
      totalAllocatedAmount: allocations
        .filter(item => item.status === 'active')
        .reduce((total, item) => total + item.allocatedAmount, 0),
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

    const donation = await Donation.findById(allocation.donation);
    const program = await Program.findById(allocation.program);

    if (!donation || !program) {
      return res.status(404).json({
        message: 'Related donation or program not found'
      });
    }
    if (donation.status !== 'active') {
  return res.status(400).json({
    message: 'Cannot update allocation because donation is archived'
  });
}

    const otherDonationAllocations = await DonationAllocation.aggregate([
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
          totalAllocated: { $sum: '$allocatedAmount' }
        }
      }
    ]);

    const otherDonationTotal =
      otherDonationAllocations[0]?.totalAllocated || 0;

    if (otherDonationTotal + newAmount > donation.amount) {
      return res.status(400).json({
        message: 'Update exceeds available donation balance',
        donationAmount: donation.amount,
        alreadyAllocated: otherDonationTotal,
        remainingAmount: donation.amount - otherDonationTotal
      });
    }

    const otherProgramAllocations = await DonationAllocation.aggregate([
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
          totalAllocated: { $sum: '$allocatedAmount' }
        }
      }
    ]);

    const otherProgramTotal =
      otherProgramAllocations[0]?.totalAllocated || 0;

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

    if (allocationDate !== undefined) {
      const parsedDate = new Date(allocationDate);

      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          message: 'Invalid allocation date'
        });
      }

      allocation.allocationDate = parsedDate;
    }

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

    // Reduce the program's active allocated amount
    program.allocatedAmount = Math.max(
      0,
      program.allocatedAmount - allocation.allocatedAmount
    );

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
    message: 'Cannot restore allocation because donation is archived'
  });
}

    const activeAllocations = await DonationAllocation.aggregate([
      {
        $match: {
          donation: donation._id,
          status: 'active'
        }
      },
      {
        $group: {
          _id: null,
          totalAllocated: { $sum: '$allocatedAmount' }
        }
      }
    ]);

    const donationTotal = activeAllocations[0]?.totalAllocated || 0;

    if (donationTotal + allocation.allocatedAmount > donation.amount) {
      return res.status(400).json({
        message: 'Cannot restore: donation balance is insufficient',
        remainingAmount: donation.amount - donationTotal
      });
    }

    if (
      program.allocatedAmount + allocation.allocatedAmount >
      program.budget
    ) {
      return res.status(400).json({
        message: 'Cannot restore: program budget is insufficient',
        remainingBudget: program.budget - program.allocatedAmount
      });
    }

    allocation.status = 'active';
    await allocation.save();

    program.allocatedAmount += allocation.allocatedAmount;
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