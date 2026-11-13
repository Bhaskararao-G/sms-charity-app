import ProgramActivity from '../models/ProgramActivity.js';
import Program from '../models/Program.js';
import ProgramCoordinator from '../models/ProgramCoordinator.js';
import User from '../models/User.js';

// Create a program activity
export const createActivity = async (req, res) => {
  try {
    const {
      programId,
      coordinatorId,
      activityName,
      description,
      activityDate,
      location
    } = req.body;

    if (
      !programId ||
      !coordinatorId ||
      !activityName ||
      !description ||
      !activityDate ||
      !location
    ) {
      return res.status(400).json({
        message: 'All fields are required'
      });
    }

    const program = await Program.findOne({ programId });

    if (!program || program.status === 'archived') {
      return res.status(404).json({
        message: 'Active program not found'
      });
    }

    const date = new Date(activityDate);

    if (Number.isNaN(date.getTime())) {
      return res.status(400).json({
        message: 'Invalid activity date'
      });
    }
    const coordinator = await User.findById(coordinatorId);

if (!coordinator || coordinator.status !== 'active') {
  return res.status(400).json({
    message: 'Coordinator not found or user account is inactive'
  });
}

    const assignment = await ProgramCoordinator.findOne({
      program: program._id,
      coordinator: coordinatorId,
      status: 'active'
    });

    if (!assignment) {
      return res.status(400).json({
        message: 'Coordinator is not actively assigned to this program'
      });
    }

    const activity = await ProgramActivity.create({
      program: program._id,
      coordinator: coordinatorId,
      activityName,
      description,
      activityDate: date,
      location,
      createdBy: req.user._id
    });

    await activity.populate([
      { path: 'program', select: 'programId programName' },
      { path: 'coordinator', select: 'fullName email role' },
      { path: 'createdBy', select: 'fullName email' }
    ]);

    return res.status(201).json({
      message: 'Program activity created successfully',
      activity
    });

  } catch (error) {
    console.error('Create Activity Error:', error);

    return res.status(500).json({
      message: 'Server error while creating program activity'
    });
  }
};
// Get all activities of a program
export const getProgramActivities = async (req, res) => {
  try {
    const { programId } = req.params;

    const program = await Program.findOne({ programId });

    if (!program) {
      return res.status(404).json({
        message: 'Program not found'
      });
    }

    const activities = await ProgramActivity.find({
      program: program._id
    })
      .populate('program', 'programId programName')
      .populate('coordinator', 'fullName email role')
      .populate('createdBy', 'fullName email')
      .sort({ activityDate: -1 });

    return res.status(200).json({
      programId: program.programId,
      programName: program.programName,
      totalActivities: activities.length,
      activities
    });

  } catch (error) {
    console.error('Get Program Activities Error:', error);

    return res.status(500).json({
      message: 'Server error while fetching program activities'
    });
  }
};
// Update program activity
export const updateActivity = async (req, res) => {
  try {
    const { activityId } = req.params;

    const {
      activityName,
      description,
      activityDate,
      location,
      coordinatorId,
      status
    } = req.body;

    const activity = await ProgramActivity.findById(activityId);

    if (!activity) {
      return res.status(404).json({
        message: 'Program activity not found'
      });
    }

    if (activityName !== undefined) {
      activity.activityName = activityName;
    }

    if (description !== undefined) {
      activity.description = description;
    }

    if (location !== undefined) {
      activity.location = location;
    }

    if (activityDate !== undefined) {
      const date = new Date(activityDate);

      if (Number.isNaN(date.getTime())) {
        return res.status(400).json({
          message: 'Invalid activity date'
        });
      }

      activity.activityDate = date;
    }

    if (status !== undefined) {
      if (!['planned', 'ongoing', 'completed', 'cancelled'].includes(status)) {
        return res.status(400).json({
          message: 'Invalid activity status'
        });
      }

      activity.status = status;
    }

    if (coordinatorId !== undefined) {
       const coordinator = await User.findById(coordinatorId);

  if (!coordinator || coordinator.status !== 'active') {
    return res.status(400).json({
      message: 'Coordinator not found or user account is inactive'
    });
  }
      const assignment = await ProgramCoordinator.findOne({
        program: activity.program,
        coordinator: coordinatorId,
        status: 'active'
      });

      if (!assignment) {
        return res.status(400).json({
          message: 'Coordinator is not actively assigned to this program'
        });
      }

      activity.coordinator = coordinatorId;
    }

    await activity.save();

    await activity.populate([
      { path: 'program', select: 'programId programName' },
      { path: 'coordinator', select: 'fullName email role' },
      { path: 'createdBy', select: 'fullName email' }
    ]);

    return res.status(200).json({
      message: 'Program activity updated successfully',
      activity
    });

  } catch (error) {
    console.error('Update Activity Error:', error);

    return res.status(500).json({
      message: 'Server error while updating program activity'
    });
  }
};
export const getActivityById = async (req, res) => {
  try {
    const { activityId } = req.params;

    const activity = await ProgramActivity.findById(activityId)
      .populate('program', 'programId programName status')
      .populate('coordinator', 'fullName email role status')
      .populate('createdBy', 'fullName email');

    if (!activity) {
      return res.status(404).json({
        message: 'Program activity not found'
      });
    }

    return res.status(200).json({
      message: 'Activity details fetched successfully',
      activity
    });

  } catch (error) {
    console.error('Get Activity By ID Error:', error);

    return res.status(500).json({
      message: 'Failed to fetch activity details',
      error: error.message
    });
  }
};
export const archiveActivity = async (req, res) => {
  try {
    const { activityId } = req.params;

    const activity = await ProgramActivity.findById(activityId);

    if (!activity) {
      return res.status(404).json({
        message: 'Program activity not found'
      });
    }

    if (activity.status === 'archived') {
      return res.status(400).json({
        message: 'Activity is already archived'
      });
    }

    // Preserve the original activity status before archiving
    activity.previousStatus = activity.status;
    activity.status = 'archived';

    await activity.save();

    return res.status(200).json({
      message: 'Program activity archived successfully',
      activityId: activity._id,
      status: activity.status
    });

  } catch (error) {
    console.error('Archive Activity Error:', error);

    return res.status(500).json({
      message: 'Failed to archive program activity',
      error: error.message
    });
  }
};
export const restoreActivity = async (req, res) => {
  try {
    const { activityId } = req.params;

    const activity = await ProgramActivity.findById(activityId);

    if (!activity) {
      return res.status(404).json({
        message: 'Program activity not found'
      });
    }

    if (activity.status !== 'archived') {
      return res.status(400).json({
        message: 'Activity is not archived'
      });
    }

    const program = await Program.findById(activity.program);

    if (!program || program.status === 'archived') {
      return res.status(400).json({
        message: 'Cannot restore activity because program is unavailable'
      });
    }

    const coordinator = await User.findById(activity.coordinator);

    if (!coordinator || coordinator.status !== 'active') {
      return res.status(400).json({
        message: 'Cannot restore activity because coordinator is inactive'
      });
    }

    const assignment = await ProgramCoordinator.findOne({
      program: activity.program,
      coordinator: activity.coordinator,
      status: 'active'
    });

    if (!assignment) {
      return res.status(400).json({
        message: 'Cannot restore activity because coordinator assignment is inactive'
      });
    }

    activity.status = activity.previousStatus || 'planned';
    activity.previousStatus = undefined;

    await activity.save();

    return res.status(200).json({
      message: 'Program activity restored successfully',
      activityId: activity._id,
      status: activity.status
    });

  } catch (error) {
    console.error('Restore Activity Error:', error);

    return res.status(500).json({
      message: 'Failed to restore program activity',
      error: error.message
    });
  }
};