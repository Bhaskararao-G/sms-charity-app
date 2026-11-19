import ProgramCoordinator from '../models/ProgramCoordinator.js';
import Program from '../models/Program.js';
import User from '../models/User.js';
import mongoose from 'mongoose';

// Assign a coordinator to a program
export const assignCoordinator = async (req, res) => {
  try {
    const { programId, coordinatorId } = req.body;

    if (!programId || !coordinatorId) {
      return res.status(400).json({
        message: 'Program ID and Coordinator ID are required'
      });
    }

    const program = await Program.findOne({ programId });

    if (!program) {
      return res.status(404).json({
        message: 'Program not found'
      });
    }

    if (program.status === 'archived') {
      return res.status(400).json({
        message: 'Cannot assign coordinator to an archived program'
      });
    }

    const coordinator = await User.findById(coordinatorId);

    if (!coordinator || coordinator.status !== 'active') {
      return res.status(404).json({
        message: 'Active coordinator not found'
      });
    }

    // Check whether this coordinator was already assigned
    const existingAssignment = await ProgramCoordinator.findOne({
      program: program._id,
      coordinator: coordinator._id
    });

    if (existingAssignment) {
      if (existingAssignment.status === 'active') {
        return res.status(409).json({
          message: 'This coordinator is already assigned to this program'
        });
      }

      // Reactivate the previous inactive assignment
      existingAssignment.status = 'active';
      existingAssignment.assignedBy = req.user._id;
      existingAssignment.assignedAt = new Date();

      await existingAssignment.save();

      await existingAssignment.populate([
        { path: 'program', select: 'programId programName' },
        { path: 'coordinator', select: 'fullName email role status' },
        { path: 'assignedBy', select: 'fullName email' }
      ]);

      return res.status(200).json({
        message: 'Previous coordinator assignment reactivated successfully',
        assignment: existingAssignment
      });
    }

    const assignment = await ProgramCoordinator.create({
      program: program._id,
      coordinator: coordinator._id,
      assignedBy: req.user._id
    });

    await assignment.populate([
      { path: 'program', select: 'programId programName' },
      { path: 'coordinator', select: 'fullName email role status' },
      { path: 'assignedBy', select: 'fullName email' }
    ]);

    return res.status(201).json({
      message: 'Coordinator assigned successfully',
      assignment
    });

  } catch (error) {
    console.error('Assign Coordinator Error:', error);

    return res.status(500).json({
      message: 'Server error while assigning coordinator',
      error: error.message
    });
  }
};

// Get coordinators assigned to a program

export const getProgramCoordinators = async (req, res) => {
  try {
    const { programId } = req.params;

    const {
      q,
      status,
      coordinatorId,
      assignedBy,
      dateFrom,
      dateTo,
      page = 1,
      limit = 10,
      sortBy = 'assignedAt',
      sortOrder = 'desc'
    } = req.query;

    // Validate program
    const program = await Program.findOne({ programId });

    if (!program) {
      return res.status(404).json({
        message: 'Program not found'
      });
    }

    // Validate pagination
    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (
      !Number.isInteger(pageNumber) ||
      !Number.isInteger(limitNumber) ||
      pageNumber < 1 ||
      limitNumber < 1 ||
      limitNumber > 100
    ) {
      return res.status(400).json({
        message: 'Invalid page or limit. Limit must be between 1 and 100.'
      });
    }

    // Validate sorting
    const allowedSortFields = ['assignedAt', 'fullName'];

    if (!allowedSortFields.includes(sortBy)) {
      return res.status(400).json({
        message: 'Invalid sortBy field'
      });
    }

    if (!['asc', 'desc'].includes(sortOrder)) {
      return res.status(400).json({
        message: 'sortOrder must be asc or desc'
      });
    }

    // Build filters
    const filter = {
      program: program._id
    };

    if (status) {
      const statuses = status.split(',').map(s => s.trim());

      if (
        statuses.some(s => !['active', 'inactive'].includes(s))
      ) {
        return res.status(400).json({
          message: 'Invalid coordinator status'
        });
      }

      filter.status = { $in: statuses };
    }

    if (coordinatorId) {
      if (!mongoose.Types.ObjectId.isValid(coordinatorId)) {
        return res.status(400).json({
          message: 'Invalid coordinator ID'
        });
      }

      filter.coordinator = coordinatorId;
    }

    if (assignedBy) {
      if (!mongoose.Types.ObjectId.isValid(assignedBy)) {
        return res.status(400).json({
          message: 'Invalid assignedBy ID'
        });
      }

      filter.assignedBy = assignedBy;
    }

    if (dateFrom || dateTo) {
      filter.assignedAt = {};

      if (dateFrom) {
        const from = new Date(dateFrom);

        if (isNaN(from.getTime())) {
          return res.status(400).json({
            message: 'Invalid dateFrom'
          });
        }

        filter.assignedAt.$gte = from;
      }

      if (dateTo) {
        const to = new Date(dateTo);

        if (isNaN(to.getTime())) {
          return res.status(400).json({
            message: 'Invalid dateTo'
          });
        }

        to.setHours(23, 59, 59, 999);
        filter.assignedAt.$lte = to;
      }

      if (
        filter.assignedAt.$gte &&
        filter.assignedAt.$lte &&
        filter.assignedAt.$gte > filter.assignedAt.$lte
      ) {
        return res.status(400).json({
          message: 'dateFrom cannot be greater than dateTo'
        });
      }
    }

    // Search coordinator name/email
    if (q && q.trim()) {
      const searchRegex = new RegExp(
        q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
        'i'
      );

      const matchingUsers = await User.find({
        $or: [
          { fullName: searchRegex },
          { email: searchRegex }
        ]
      }).select('_id');

      filter.coordinator = {
        ...(coordinatorId ? { $eq: coordinatorId } : {}),
        $in: matchingUsers.map(user => user._id)
      };
    }

    const sortDirection = sortOrder === 'asc' ? 1 : -1;

    // Full name sorting needs aggregation lookup before pagination
    if (sortBy === 'fullName') {
      const pipeline = [
        { $match: filter },
        {
          $lookup: {
            from: User.collection.name,
            localField: 'coordinator',
            foreignField: '_id',
             pipeline: [
      {
        $project: {
          password: 0,
          resetPasswordToken: 0,
          resetPasswordExpires: 0
        }
      }
    ],
            as: 'coordinatorDetails'
          }
        },
        { $unwind: '$coordinatorDetails' },
        { $sort: { 'coordinatorDetails.fullName': sortDirection, _id: 1 } },
        {
          $facet: {
            data: [
              { $skip: (pageNumber - 1) * limitNumber },
              { $limit: limitNumber }
            ],
            total: [{ $count: 'count' }]
          }
        }
      ];

      const result = await ProgramCoordinator.aggregate(pipeline);

      const coordinators = result[0]?.data || [];
      const totalCoordinators = result[0]?.total[0]?.count || 0;

      const populatedCoordinators = await ProgramCoordinator.populate(
        coordinators,
        [
          { path: 'program', select: 'programId programName' },
          { path: 'coordinator', select: 'fullName email role status' },
          { path: 'assignedBy', select: 'fullName email' }
        ]
      );

      return res.status(200).json({
        programId: program.programId,
        programName: program.programName,
        totalCoordinators,
        currentPage: pageNumber,
        totalPages: Math.ceil(totalCoordinators / limitNumber),
        limit: limitNumber,
        coordinators: populatedCoordinators
      });
    }

    // Assigned date sorting
    const totalCoordinators = await ProgramCoordinator.countDocuments(filter);

    const coordinators = await ProgramCoordinator.find(filter)
      .populate('program', 'programId programName')
      .populate('coordinator', 'fullName email role status')
      .populate('assignedBy', 'fullName email')
      .sort({ assignedAt: sortDirection, _id: 1 })
      .skip((pageNumber - 1) * limitNumber)
      .limit(limitNumber);

    return res.status(200).json({
      programId: program.programId,
      programName: program.programName,
      totalCoordinators,
      currentPage: pageNumber,
      totalPages: Math.ceil(totalCoordinators / limitNumber),
      limit: limitNumber,
      coordinators
    });

  } catch (error) {
    console.error('Get Program Coordinators Error:', error);

    return res.status(500).json({
      message: 'Server error while fetching coordinators',
      error: error.message
    });
  }
};

export const getCoordinatorAssignmentById = async (req, res) => {
  try {
    const { assignmentId } = req.params;

    const assignment = await ProgramCoordinator.findById(assignmentId)
      .populate('program', 'programId programName status')
      .populate('coordinator', 'fullName email role status')
      .populate('assignedBy', 'fullName email');

    if (!assignment) {
      return res.status(404).json({
        message: 'Coordinator assignment not found'
      });
    }

    return res.status(200).json({
      message: 'Coordinator assignment details fetched successfully',
      assignment
    });

  } catch (error) {
    console.error('Get Coordinator Assignment Error:', error);

    return res.status(500).json({
      message: 'Failed to fetch coordinator assignment details',
      error: error.message
    });
  }
};
// Update coordinator assignment status
export const updateCoordinatorStatus = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const { status } = req.body;

    if (!['active', 'inactive'].includes(status)) {
      return res.status(400).json({
        message: 'Status must be active or inactive'
      });
    }

    const assignment = await ProgramCoordinator.findById(assignmentId);

    if (!assignment) {
      return res.status(404).json({
        message: 'Coordinator assignment not found'
      });
    }

    assignment.status = status;
await assignment.save();

// Populate program and user details
await assignment.populate([
  { path: 'program', select: 'programId programName' },
  { path: 'coordinator', select: 'fullName email role status' },
  { path: 'assignedBy', select: 'fullName email' }
]);

return res.status(200).json({
  message: 'Coordinator status updated successfully',
  assignment
});

  } catch (error) {
    console.error('Update Coordinator Status Error:', error);

    return res.status(500).json({
      message: 'Server error while updating coordinator status'
    });
  }
};
export const updateCoordinatorAssignment = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const { coordinatorId } = req.body;

    if (!coordinatorId) {
      return res.status(400).json({
        message: 'New coordinator ID is required'
      });
    }

    const assignment = await ProgramCoordinator.findById(assignmentId);

    if (!assignment) {
      return res.status(404).json({
        message: 'Coordinator assignment not found'
      });
    }

    const program = await Program.findById(assignment.program);

    if (!program || program.status === 'archived') {
      return res.status(400).json({
        message: 'Cannot update assignment because program is unavailable'
      });
    }

    const coordinator = await User.findById(coordinatorId);

    if (!coordinator || coordinator.status !== 'active') {
      return res.status(404).json({
        message: 'Active coordinator not found'
      });
    }

    // If the same coordinator is already assigned in another record
    const duplicateAssignment = await ProgramCoordinator.findOne({
      program: assignment.program,
      coordinator: coordinator._id,
      _id: { $ne: assignment._id }
    });

    if (duplicateAssignment) {
      return res.status(409).json({
        message: duplicateAssignment.status === 'active'
          ? 'This coordinator is already assigned to this program'
          : 'This coordinator has a previous inactive assignment. Reactivate that assignment instead.'
      });
    }

    assignment.coordinator = coordinator._id;
    assignment.assignedBy = req.user._id;
    assignment.assignedAt = new Date();

    await assignment.save();

    await assignment.populate([
      { path: 'program', select: 'programId programName' },
      { path: 'coordinator', select: 'fullName email role status' },
      { path: 'assignedBy', select: 'fullName email' }
    ]);

    return res.status(200).json({
      message: 'Coordinator assignment updated successfully',
      assignment
    });

  } catch (error) {
    console.error('Update Coordinator Assignment Error:', error);

    return res.status(500).json({
      message: 'Failed to update coordinator assignment',
      error: error.message
    });
  }
};