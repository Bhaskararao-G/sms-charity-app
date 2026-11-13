import Program from "../models/Program.js";
import { generateProgramId } from "../utils/generateProgramId.js";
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
    const programs = await Program.find()
      .populate('createdBy', 'fullName email')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      totalPrograms: programs.length,
      programs
    });

  } catch (error) {
    console.error('Get Programs Error:', error);

    return res.status(500).json({
      message: 'Server error while fetching programs'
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

