import ProgramActivity from '../models/ProgramActivity.js';
import Program from '../models/Program.js';
import mongoose from 'mongoose';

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
