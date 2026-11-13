import ProgramCoordinator from '../models/ProgramCoordinator.js';
import Program from '../models/Program.js';
import User from '../models/User.js';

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

    const program = await Program.findOne({ programId });

    if (!program) {
      return res.status(404).json({
        message: 'Program not found'
      });
    }

    const coordinators = await ProgramCoordinator.find({
  program: program._id
})
  .populate('program', 'programId programName')
  .populate('coordinator', 'fullName email role')
  .populate('assignedBy', 'fullName email')
  .sort({ assignedAt: -1 });

    return res.status(200).json({
      programId: program.programId,
      programName: program.programName,
      totalCoordinators: coordinators.length,
      coordinators
    });

  } catch (error) {
    console.error('Get Program Coordinators Error:', error);

    return res.status(500).json({
      message: 'Server error while fetching coordinators'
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
  { path: 'coordinator', select: 'fullName email role' },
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