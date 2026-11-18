import Program from "../models/Program.js";
import { generateProgramId } from "../utils/generateProgramId.js";
import ProgramCoordinator from "../models/ProgramCoordinator.js";
import mongoose from "mongoose";
export const createProgram = async (req, res) => {
  try {
    const {
      programName,
      description,
      objectives,
      startDate,
      endDate,
      location,
      budget,
    } = req.body;

    // Validate required fields
    if (
      !programName ||
      !description ||
      !startDate ||
      !endDate ||
      !location ||
      budget === undefined ||
      budget === null ||
      budget === ""
    ) {
      return res.status(400).json({
        message: "Please provide all required program details",
      });
    }

    // Validate budget
    if (!Number.isFinite(Number(budget)) || Number(budget) < 0) {
      return res.status(400).json({
        message: "Budget must be a valid non-negative number",
      });
    }

    // Validate dates
    const programStartDate = new Date(startDate);
    const programEndDate = new Date(endDate);

    if (
      Number.isNaN(programStartDate.getTime()) ||
      Number.isNaN(programEndDate.getTime())
    ) {
      return res.status(400).json({
        message: "Please provide valid program dates",
      });
    }

    if (programEndDate < programStartDate) {
      return res.status(400).json({
        message: "End date cannot be before start date",
      });
    }

    // Validate objectives
    if (objectives !== undefined && !Array.isArray(objectives)) {
      return res.status(400).json({
        message: "Objectives must be an array",
      });
    }
    const programId = await generateProgramId();
    const program = await Program.create({
      programId,
      programName,
      description,
      objectives,
      startDate: programStartDate,
      endDate: programEndDate,
      location,
      budget: Number(budget),
      createdBy: req.user._id,
    });

    return res.status(201).json({
      message: "Program created successfully",
      program,
    });
  } catch (error) {
    console.error("Create Program Error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Server error while creating program",
    });
  }
};

export const getPrograms = async (req, res) => {
  try {
    const {
      q,
      status,
      location,
      dateFrom,
      dateTo,
      minBudget,
      maxBudget,
      createdBy,
      coordinatorId,
      page = 1,
      limit = 10,
      sortBy = "createdAt",
      sortOrder = "desc",
    } = req.query;

    // 1. Validate pagination
    const currentPage = Number(page);
    const pageLimit = Number(limit);

    if (
      !Number.isInteger(currentPage) ||
      !Number.isInteger(pageLimit) ||
      currentPage < 1 ||
      pageLimit < 1 ||
      pageLimit > 100
    ) {
      return res.status(400).json({
        message: "Invalid page or limit. Limit must be between 1 and 100.",
      });
    }

    // 2. Validate sorting
    const allowedSortFields = [
      "createdAt",
      "programName",
      "programId",
      "startDate",
      "endDate",
      "budget",
      "allocatedAmount",
    ];

    if (!allowedSortFields.includes(sortBy)) {
      return res.status(400).json({
        message: "Invalid sortBy field",
      });
    }

    if (!["asc", "desc"].includes(sortOrder)) {
      return res.status(400).json({
        message: "sortOrder must be asc or desc",
      });
    }

    // 3. Validate multiple statuses
    const validStatuses = [
      "planned",
      "active",
      "completed",
      "archived",
    ];

    let selectedStatuses = [];

    if (status) {
      selectedStatuses = status.split(",").map((item) => item.trim());

      if (
        selectedStatuses.some(
          (item) => !item || !validStatuses.includes(item)
        )
      ) {
        return res.status(400).json({
          message: "Invalid program status",
        });
      }

      selectedStatuses = [...new Set(selectedStatuses)];
    }

    // 4. Validate MongoDB IDs
    if (createdBy && !mongoose.Types.ObjectId.isValid(createdBy)) {
      return res.status(400).json({
        message: "Invalid creator ID",
      });
    }

    if (
      coordinatorId &&
      !mongoose.Types.ObjectId.isValid(coordinatorId)
    ) {
      return res.status(400).json({
        message: "Invalid coordinator ID",
      });
    }

    // 5. Validate date range
    let fromDate;
    let toDate;

    if (dateFrom) {
      fromDate = new Date(dateFrom);

      if (Number.isNaN(fromDate.getTime())) {
        return res.status(400).json({
          message: "Invalid dateFrom",
        });
      }
    }

    if (dateTo) {
      toDate = new Date(dateTo);

      if (Number.isNaN(toDate.getTime())) {
        return res.status(400).json({
          message: "Invalid dateTo",
        });
      }
    }

    if (fromDate && toDate && fromDate > toDate) {
      return res.status(400).json({
        message: "dateFrom cannot be greater than dateTo",
      });
    }

    // 6. Validate budget range
    let minimumBudget;
    let maximumBudget;

    if (minBudget !== undefined) {
      minimumBudget = Number(minBudget);

      if (!Number.isFinite(minimumBudget) || minimumBudget < 0) {
        return res.status(400).json({
          message: "Invalid minBudget",
        });
      }
    }

    if (maxBudget !== undefined) {
      maximumBudget = Number(maxBudget);

      if (!Number.isFinite(maximumBudget) || maximumBudget < 0) {
        return res.status(400).json({
          message: "Invalid maxBudget",
        });
      }
    }

    if (
      minimumBudget !== undefined &&
      maximumBudget !== undefined &&
      minimumBudget > maximumBudget
    ) {
      return res.status(400).json({
        message: "minBudget cannot be greater than maxBudget",
      });
    }

    // 7. Build Program filter
    const filter = {};

    if (selectedStatuses.length === 1) {
      filter.status = selectedStatuses[0];
    } else if (selectedStatuses.length > 1) {
      filter.status = { $in: selectedStatuses };
    }

    // Literal substring search
    if (q && q.trim()) {
      const escapedQ = q
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      const regex = new RegExp(escapedQ, "i");

      filter.$or = [
        { programId: regex },
        { programName: regex },
        { description: regex },
        { location: regex },
      ];
    }

    // Case-insensitive exact location
    if (location && location.trim()) {
      const escapedLocation = location
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.location = new RegExp(`^${escapedLocation}$`, "i");
    }

    // Start date range
    if (fromDate || toDate) {
      filter.startDate = {};

      if (fromDate) {
        filter.startDate.$gte = fromDate;
      }

      if (toDate) {
        filter.startDate.$lte = toDate;
      }
    }

    // Budget range
    if (minimumBudget !== undefined || maximumBudget !== undefined) {
      filter.budget = {};

      if (minimumBudget !== undefined) {
        filter.budget.$gte = minimumBudget;
      }

      if (maximumBudget !== undefined) {
        filter.budget.$lte = maximumBudget;
      }
    }

    if (createdBy) {
      filter.createdBy = new mongoose.Types.ObjectId(createdBy);
    }

    // 8. Active coordinator existence filter
    if (coordinatorId) {
      const assignedProgramIds = await ProgramCoordinator.distinct(
        "program",
        {
          coordinator: new mongoose.Types.ObjectId(coordinatorId),
          status: "active",
        }
      );

      filter._id = { $in: assignedProgramIds };
    }

    // 9. Pagination and sorting
    const skip = (currentPage - 1) * pageLimit;

    const sortDirection = sortOrder === "asc" ? 1 : -1;

    const sort = {
      [sortBy]: sortDirection,
      _id: 1,
    };

    // 10. Fetch records, count and filtered summary
    const [programs, totalPrograms, summaryResult] = await Promise.all([
      Program.find(filter)
        .populate("createdBy", "fullName email")
        .sort(sort)
        .skip(skip)
        .limit(pageLimit),

      Program.countDocuments(filter),

      Program.aggregate([
        { $match: filter },
        {
          $group: {
            _id: null,
            totalBudget: { $sum: "$budget" },
            totalAllocatedAmount: { $sum: "$allocatedAmount" },
          },
        },
      ]),
    ]);

    const totals = summaryResult[0] || {
      totalBudget: 0,
      totalAllocatedAmount: 0,
    };

    const summary = {
      totalBudget: totals.totalBudget,
      totalAllocatedAmount: totals.totalAllocatedAmount,
      remainingBudget:
        totals.totalBudget - totals.totalAllocatedAmount,
    };

    return res.status(200).json({
      totalPrograms,
      currentPage,
      totalPages: Math.ceil(totalPrograms / pageLimit),
      limit: pageLimit,
      summary,
      programs,
    });
  } catch (error) {
    console.error("Get Programs Error:", error);

    return res.status(500).json({
      message: "Server error while fetching programs",
      error: error.message,
    });
  }
};

export const getProgramById = async (req, res) => {
  try {
    const { programId } = req.params;

    const program = await Program.findOne({ programId })
      .populate('createdBy', 'fullName email');

    if (!program) {
      return res.status(404).json({
        message: 'Program not found'
      });
    }

    return res.status(200).json({
      program
    });

  } catch (error) {
    console.error('Get Program Error:', error);

    return res.status(500).json({
      message: 'Server error while fetching program'
    });
  }
};

export const updateProgram = async (req, res) => {
  try {
    const { programId } = req.params;

    const {
      programName,
      description,
      objectives,
      startDate,
      endDate,
      location,
      budget,
      status
    } = req.body;

    const program = await Program.findOne({ programId });

    if (!program) {
      return res.status(404).json({
        message: 'Program not found'
      });
    }

    if (program.status === 'archived') {
      return res.status(400).json({
        message: 'Archived program cannot be updated'
      });
    }

    if (budget !== undefined) {
      if (
        budget === null ||
        budget === '' ||
        !Number.isFinite(Number(budget)) ||
        Number(budget) < program.allocatedAmount
      ) {
        return res.status(400).json({
          message: 'Budget cannot be less than allocated amount'
        });
      }
      program.budget = Number(budget);
    }

    if (programName !== undefined) program.programName = programName;
    if (description !== undefined) program.description = description;
    if (objectives !== undefined) {
      if (!Array.isArray(objectives)) {
        return res.status(400).json({
          message: 'Objectives must be an array'
        });
      }
      program.objectives = objectives;
    }
    if (location !== undefined) program.location = location;
    if (status !== undefined) program.status = status;

    const newStartDate = startDate !== undefined
      ? new Date(startDate)
      : program.startDate;

    const newEndDate = endDate !== undefined
      ? new Date(endDate)
      : program.endDate;

    if (
      Number.isNaN(newStartDate.getTime()) ||
      Number.isNaN(newEndDate.getTime()) ||
      newEndDate < newStartDate
    ) {
      return res.status(400).json({
        message: 'Please provide valid program dates'
      });
    }

    program.startDate = newStartDate;
    program.endDate = newEndDate;

    await program.save();

    return res.status(200).json({
      message: 'Program updated successfully',
      program
    });

  } catch (error) {
    console.error('Update Program Error:', error);

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        message: error.message
      });
    }

    return res.status(500).json({
      message: 'Server error while updating program'
    });
  }
};

export const archiveProgram = async (req, res) => {
  try {
    const { programId } = req.params;

    const program = await Program.findOne({ programId });

    if (!program) {
      return res.status(404).json({
        message: 'Program not found'
      });
    }

    if (program.status === 'archived') {
      return res.status(400).json({
        message: 'Program is already archived'
      });
    }

    program.status = 'archived';

    await program.save();

    return res.status(200).json({
      message: 'Program archived successfully',
      program
    });

  } catch (error) {
    console.error('Archive Program Error:', error);

    return res.status(500).json({
      message: 'Server error while archiving program'
    });
  }
};
export const restoreProgram = async (req, res) => {
  try {
    const { programId } = req.params;

    const program = await Program.findOne({ programId });

    if (!program) {
      return res.status(404).json({
        message: 'Program not found'
      });
    }

    if (program.status !== 'archived') {
      return res.status(400).json({
        message: 'Only archived programs can be restored'
      });
    }

    program.status = 'planned';

    await program.save();

    return res.status(200).json({
      message: 'Program restored successfully',
      program
    });

  } catch (error) {
    console.error('Restore Program Error:', error);

    return res.status(500).json({
      message: 'Server error while restoring program'
    });
  }
};

