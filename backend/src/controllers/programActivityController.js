import ProgramActivity from '../models/ProgramActivity.js';
import Program from '../models/Program.js';
import ProgramCoordinator from '../models/ProgramCoordinator.js';
import User from '../models/User.js';
import mongoose from 'mongoose';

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

    // Validate required fields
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

    // Validate text fields
    if (
      typeof activityName !== 'string' ||
      !activityName.trim() ||
      typeof description !== 'string' ||
      !description.trim() ||
      typeof location !== 'string' ||
      !location.trim()
    ) {
      return res.status(400).json({
        message: 'Activity name, description and location cannot be empty'
      });
    }

    // Validate coordinator ID
    if (!mongoose.Types.ObjectId.isValid(coordinatorId)) {
      return res.status(400).json({
        message: 'Invalid coordinator ID'
      });
    }

    // Find program
    const program = await Program.findOne({ programId });

    if (!program || program.status === 'archived') {
      return res.status(404).json({
        message: 'Active program not found'
      });
    }

    // Validate activity date
    const date = new Date(activityDate);

    if (Number.isNaN(date.getTime())) {
      return res.status(400).json({
        message: 'Invalid activity date'
      });
    }

    // Validate coordinator
    const coordinator = await User.findById(coordinatorId);

    if (!coordinator || coordinator.status !== 'active') {
      return res.status(400).json({
        message: 'Coordinator not found or user account is inactive'
      });
    }

    // Verify active coordinator assignment
    const assignment = await ProgramCoordinator.findOne({
      program: program._id,
      coordinator: coordinator._id,
      status: 'active'
    });

    if (!assignment) {
      return res.status(400).json({
        message: 'Coordinator is not actively assigned to this program'
      });
    }

    // Create activity
    const activity = await ProgramActivity.create({
      program: program._id,
      coordinator: coordinator._id,
      activityName: activityName.trim(),
      description: description.trim(),
      activityDate: date,
      location: location.trim(),
      createdBy: req.user._id
    });

    // Populate response
    await activity.populate([
      { path: 'program', select: 'programId programName' },
      { path: 'coordinator', select: 'fullName email role status' },
      { path: 'createdBy', select: 'fullName email' }
    ]);

    return res.status(201).json({
      message: 'Program activity created successfully',
      activity
    });

  } catch (error) {
    console.error('Create Activity Error:', error);

    return res.status(500).json({
      message: 'Server error while creating program activity',
      error: error.message
    });
  }
};

//get activities
export const getProgramActivities = async (req, res) => {
  try {
    const { programId } = req.params;

    const {
      q,
      status,
      coordinatorId,
      location,
      dateFrom,
      dateTo,
      page = 1,
      limit = 10,
      sortBy = 'activityDate',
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
    const allowedSortFields = [
      'activityDate',
      'createdAt',
      'activityName'
    ];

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

    const filter = {
      program: program._id
    };

    // Status filter
    if (status) {
      const statuses = status.split(',').map(s => s.trim());

      const allowedStatuses = [
        'planned',
        'ongoing',
        'completed',
        'cancelled',
        'archived'
      ];

      if (statuses.some(s => !allowedStatuses.includes(s))) {
        return res.status(400).json({
          message: 'Invalid activity status'
        });
      }

      filter.status = { $in: statuses };
    }

    // Coordinator ID filter
    if (coordinatorId) {
      if (!mongoose.Types.ObjectId.isValid(coordinatorId)) {
        return res.status(400).json({
          message: 'Invalid coordinator ID'
        });
      }

      filter.coordinator = coordinatorId;
    }

    // Exact case-insensitive location filter
    if (location && location.trim()) {
      filter.location = new RegExp(
        '^' + location.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$',
        'i'
      );
    }

    // Activity date range filter
    if (dateFrom || dateTo) {
      filter.activityDate = {};

      if (dateFrom) {
        const from = new Date(dateFrom);

        if (Number.isNaN(from.getTime())) {
          return res.status(400).json({
            message: 'Invalid dateFrom'
          });
        }

        filter.activityDate.$gte = from;
      }

      if (dateTo) {
        const to = new Date(dateTo);

        if (Number.isNaN(to.getTime())) {
          return res.status(400).json({
            message: 'Invalid dateTo'
          });
        }

        to.setHours(23, 59, 59, 999);
        filter.activityDate.$lte = to;
      }

      if (
        filter.activityDate.$gte &&
        filter.activityDate.$lte &&
        filter.activityDate.$gte > filter.activityDate.$lte
      ) {
        return res.status(400).json({
          message: 'dateFrom cannot be greater than dateTo'
        });
      }
    }

    // Search activity name, description, location and coordinator name
    if (q && q.trim()) {
      const searchText = q.trim();

      const searchRegex = new RegExp(
        searchText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
        'i'
      );

      const matchingUsers = await User.find({
        fullName: searchRegex
      }).select('_id');

      const matchingCoordinatorIds = matchingUsers.map(user => user._id);

      const coordinatorMatches = coordinatorId
        ? matchingCoordinatorIds.filter(
            id => id.toString() === coordinatorId
          )
        : matchingCoordinatorIds;

      filter.$or = [
        { activityName: searchRegex },
        { description: searchRegex },
        { location: searchRegex },
        { coordinator: { $in: coordinatorMatches } }
      ];
    }

    const sortDirection = sortOrder === 'asc' ? 1 : -1;

    const totalActivities =
      await ProgramActivity.countDocuments(filter);

    const activities = await ProgramActivity.find(filter)
      .populate('program', 'programId programName')
      .populate('coordinator', 'fullName email role status')
      .populate('createdBy', 'fullName email')
      .sort({
        [sortBy]: sortDirection,
        _id: 1
      })
      .skip((pageNumber - 1) * limitNumber)
      .limit(limitNumber);

    return res.status(200).json({
      programId: program.programId,
      programName: program.programName,
      totalActivities,
      currentPage: pageNumber,
      totalPages: Math.ceil(totalActivities / limitNumber),
      limit: limitNumber,
      activities
    });

  } catch (error) {
    console.error('Get Program Activities Error:', error);

    return res.status(500).json({
      message: 'Server error while fetching program activities',
      error: error.message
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

    // Prevent editing archived activities
    if (activity.status === 'archived') {
      return res.status(400).json({
        message: 'Archived activities cannot be updated. Restore the activity first.'
      });
    }

    // Validate and update activity name
    if (activityName !== undefined) {
      if (typeof activityName !== 'string' || !activityName.trim()) {
        return res.status(400).json({
          message: 'Activity name cannot be empty'
        });
      }
      activity.activityName = activityName.trim();
    }

    // Validate and update description
    if (description !== undefined) {
      if (typeof description !== 'string' || !description.trim()) {
        return res.status(400).json({
          message: 'Description cannot be empty'
        });
      }
      activity.description = description.trim();
    }

    // Validate and update location
    if (location !== undefined) {
      if (typeof location !== 'string' || !location.trim()) {
        return res.status(400).json({
          message: 'Location cannot be empty'
        });
      }
      activity.location = location.trim();
    }

    // Validate and update activity date
    if (activityDate !== undefined) {
      const date = new Date(activityDate);

      if (Number.isNaN(date.getTime())) {
        return res.status(400).json({
          message: 'Invalid activity date'
        });
      }

      activity.activityDate = date;
    }

    // Validate and update status
    if (status !== undefined) {
      const allowedStatuses = [
        'planned',
        'ongoing',
        'completed',
        'cancelled'
      ];

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          message: 'Invalid activity status'
        });
      }

      activity.status = status;
    }

    // Validate and update coordinator
    if (coordinatorId !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(coordinatorId)) {
        return res.status(400).json({
          message: 'Invalid coordinator ID'
        });
      }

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
      { path: 'coordinator', select: 'fullName email role status' },
      { path: 'createdBy', select: 'fullName email' }
    ]);

    return res.status(200).json({
      message: 'Program activity updated successfully',
      activity
    });

  } catch (error) {
    console.error('Update Activity Error:', error);

    return res.status(500).json({
      message: 'Server error while updating program activity',
      error: error.message
    });
  }
};

export const getActivityById = async (req, res) => {
  try {
    const { activityId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(activityId)) {
  return res.status(400).json({
    message: "Invalid activity ID"
  });
}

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