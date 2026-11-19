import ProgramBeneficiary from "../models/ProgramBeneficiary.js";
import Program from "../models/Program.js";
import generateBeneficiaryId from "../utils/generateBeneficiaryId.js";

export const createBeneficiary = async (req, res) => {
  try {
    const {
      programId,
      fullName,
      age,
      gender,
      phone,
      email,
      address,
      education,
      occupation,
      assistanceDetails,
    } = req.body;

    // 1. Required field validation
    if (
      typeof programId !== "string" ||
      !programId.trim() ||
      typeof fullName !== "string" ||
      !fullName.trim()
    ) {
      return res.status(400).json({
        message: "Program ID and beneficiary name are required",
      });
    }

    // 2. Validate optional text fields
    const textFields = {
      phone,
      email,
      address,
      education,
      occupation,
      assistanceDetails,
    };

    for (const [field, value] of Object.entries(textFields)) {
      if (value !== undefined && typeof value !== "string") {
        return res.status(400).json({
          message: `${field} must be a string`,
        });
      }
    }

    // 3. Validate age
    if (age !== undefined && age !== null && age !== "") {
      const parsedAge = Number(age);

      if (!Number.isInteger(parsedAge) || parsedAge < 1) {
        return res.status(400).json({
          message: "Age must be a valid positive integer",
        });
      }
    }

    // 4. Validate gender
    if (gender !== undefined && !["male", "female", "other"].includes(gender)) {
      return res.status(400).json({
        message: "Gender must be male, female or other",
      });
    }

    // 5. Find program
    const program = await Program.findOne({
      programId: programId.trim(),
    });

    if (!program || program.status === "archived") {
      return res.status(404).json({
        message: "Program not found or archived",
      });
    }

    // 6. Generate unique beneficiary ID
    const beneficiaryId = await generateBeneficiaryId();

    // 7. Create beneficiary
    const beneficiary = await ProgramBeneficiary.create({
      program: program._id,
      beneficiaryId,
      fullName: fullName.trim(),
      age:
        age !== undefined && age !== null && age !== ""
          ? Number(age)
          : undefined,
      gender,
      phone: phone?.trim(),
      email: email?.trim().toLowerCase(),
      address: address?.trim(),
      education: education?.trim(),
      occupation: occupation?.trim(),
      assistanceDetails: assistanceDetails?.trim(),
      addedBy: req.user._id,
    });

    // 8. Populate references
    const populatedBeneficiary = await ProgramBeneficiary.findById(
      beneficiary._id,
    )
      .populate("program", "programId programName")
      .populate("addedBy", "fullName email");

    return res.status(201).json({
      message: "Program beneficiary created successfully",
      beneficiary: populatedBeneficiary,
    });
  } catch (error) {
    console.error("Create beneficiary error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Beneficiary ID already exists. Please retry.",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Failed to create beneficiary",
      error: error.message,
    });
  }
};

export const getProgramBeneficiaries = async (req, res) => {
  try {
    const { programId } = req.params;

    const {
      q,
      status,
      gender,
      minAge,
      maxAge,
      dateFrom,
      dateTo,
      page = 1,
      limit = 10,
      sortBy = "createdAt",
      sortOrder = "desc",
    } = req.query;

    // 1. Validate program
    const program = await Program.findOne({ programId });

    if (!program) {
      return res.status(404).json({
        message: "Program not found",
      });
    }

    // 2. Validate pagination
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
        message: "Invalid page or limit. Limit must be between 1 and 100.",
      });
    }

    // 3. Validate sorting
    const allowedSortFields = ["createdAt", "fullName", "age", "beneficiaryId"];

    if (!allowedSortFields.includes(sortBy)) {
      return res.status(400).json({
        message: "Invalid sort field",
      });
    }

    if (!["asc", "desc"].includes(sortOrder)) {
      return res.status(400).json({
        message: "Invalid sort order",
      });
    }

    // 4. Build filter
    const filter = {
      program: program._id,
    };

    // Status supports multiple values
    if (status) {
      const statuses = status.split(",").map((s) => s.trim());

      if (
        statuses.some((s) => !["active", "inactive", "archived"].includes(s))
      ) {
        return res.status(400).json({
          message: "Invalid beneficiary status",
        });
      }

      filter.status = { $in: statuses };
    }

    // Gender filter
    if (gender) {
      if (!["male", "female", "other"].includes(gender)) {
        return res.status(400).json({
          message: "Invalid gender",
        });
      }

      filter.gender = gender;
    }

    // Age filters
    if (minAge !== undefined || maxAge !== undefined) {
      const min = minAge !== undefined ? Number(minAge) : undefined;
      const max = maxAge !== undefined ? Number(maxAge) : undefined;

      if (
        (min !== undefined && (!Number.isInteger(min) || min < 0)) ||
        (max !== undefined && (!Number.isInteger(max) || max < 0)) ||
        (min !== undefined && max !== undefined && min > max)
      ) {
        return res.status(400).json({
          message: "Invalid age range",
        });
      }

      filter.age = {};

      if (min !== undefined) filter.age.$gte = min;
      if (max !== undefined) filter.age.$lte = max;
    }

    // Date filters
    if (dateFrom || dateTo) {
      const dateFilter = {};

      if (dateFrom) {
        const from = new Date(dateFrom);

        if (Number.isNaN(from.getTime())) {
          return res.status(400).json({
            message: "Invalid dateFrom",
          });
        }

        from.setHours(0, 0, 0, 0);
        dateFilter.$gte = from;
      }

      if (dateTo) {
        const to = new Date(dateTo);

        if (Number.isNaN(to.getTime())) {
          return res.status(400).json({
            message: "Invalid dateTo",
          });
        }

        to.setHours(23, 59, 59, 999);
        dateFilter.$lte = to;
      }

      if (
        dateFilter.$gte &&
        dateFilter.$lte &&
        dateFilter.$gte > dateFilter.$lte
      ) {
        return res.status(400).json({
          message: "dateFrom cannot be after dateTo",
        });
      }

      filter.createdAt = dateFilter;
    }

    // Search across beneficiary fields
    if (q && q.trim()) {
      const search = q.trim();

      filter.$or = [
        { beneficiaryId: { $regex: search, $options: "i" } },
        { fullName: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    // 5. Count full filtered result
    const totalBeneficiaries = await ProgramBeneficiary.countDocuments(filter);

    // 6. Sorting and pagination
    const direction = sortOrder === "asc" ? 1 : -1;
    const skip = (currentPage - 1) * pageLimit;

    let beneficiaries;

    if (sortBy === "age") {
      beneficiaries = await ProgramBeneficiary.aggregate([
        { $match: filter },
        {
          $addFields: {
            ageMissing: {
              $eq: [{ $ifNull: ["$age", null] }, null],
            },
          },
        },
        {
          $sort: {
            ageMissing: 1,
            age: direction,
            _id: 1,
          },
        },
        { $sort: { ageMissing: 1, age: direction, _id: 1 } },
        { $unset: 'ageMissing' },
        { $skip: skip },
        
        { $limit: pageLimit },
      ]);

      await ProgramBeneficiary.populate(beneficiaries, [
        { path: "program", select: "programId programName" },
        { path: "addedBy", select: "fullName email" },
      ]);
    } else {
      beneficiaries = await ProgramBeneficiary.find(filter)
        .populate("program", "programId programName")
        .populate("addedBy", "fullName email")
        .sort({ [sortBy]: direction, _id: 1 })
        .skip(skip)
        .limit(pageLimit);
    }

    return res.status(200).json({
      programId: program.programId,
      programName: program.programName,
      totalBeneficiaries,
      currentPage,
      totalPages: Math.ceil(totalBeneficiaries / pageLimit),
      limit: pageLimit,
      beneficiaries,
    });
  } catch (error) {
    console.error("Get beneficiaries error:", error);

    return res.status(500).json({
      message: "Failed to fetch program beneficiaries",
      error: error.message,
    });
  }
};

export const getAllBeneficiaries = async (req, res) => {
  try {
    const {
      q,
      programId,
      status,
      gender,
      minAge,
      maxAge,
      dateFrom,
      dateTo,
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
      currentPage < 1 ||
      !Number.isInteger(pageLimit) ||
      pageLimit < 1 ||
      pageLimit > 100
    ) {
      return res.status(400).json({
        message: "Invalid page or limit. Limit must be between 1 and 100.",
      });
    }

    // 2. Validate sorting
    const allowedSortFields = ["createdAt", "fullName", "age", "beneficiaryId"];

    if (!allowedSortFields.includes(sortBy)) {
      return res.status(400).json({
        message: "Invalid sort field",
      });
    }

    if (!["asc", "desc"].includes(sortOrder)) {
      return res.status(400).json({
        message: "Invalid sort order",
      });
    }

    // 3. Build filter
    const filter = {};

    // Program filter uses business programId
    if (programId) {
      const program = await Program.findOne({
        programId: programId.trim(),
      });

      if (!program) {
        return res.status(404).json({
          message: "Program not found",
        });
      }

      filter.program = program._id;
    }

    // Status filter supports multiple values
    if (status) {
      const statuses = status.split(",").map((s) => s.trim());

      if (
        statuses.some((s) => !["active", "inactive", "archived"].includes(s))
      ) {
        return res.status(400).json({
          message: "Invalid beneficiary status",
        });
      }

      filter.status = { $in: statuses };
    }

    // Gender filter
    if (gender) {
      if (!["male", "female", "other"].includes(gender)) {
        return res.status(400).json({
          message: "Invalid gender",
        });
      }

      filter.gender = gender;
    }

    // Age range
    if (minAge !== undefined || maxAge !== undefined) {
      const min = minAge !== undefined ? Number(minAge) : undefined;
      const max = maxAge !== undefined ? Number(maxAge) : undefined;

      if (
        (min !== undefined && (!Number.isInteger(min) || min < 0)) ||
        (max !== undefined && (!Number.isInteger(max) || max < 0)) ||
        (min !== undefined && max !== undefined && min > max)
      ) {
        return res.status(400).json({
          message: "Invalid age range",
        });
      }

      filter.age = {};

      if (min !== undefined) filter.age.$gte = min;
      if (max !== undefined) filter.age.$lte = max;
    }

    // Date range on createdAt
    if (dateFrom || dateTo) {
      const dateFilter = {};

      if (dateFrom) {
        const from = new Date(dateFrom);

        if (Number.isNaN(from.getTime())) {
          return res.status(400).json({
            message: "Invalid dateFrom",
          });
        }

        from.setHours(0, 0, 0, 0);
        dateFilter.$gte = from;
      }

      if (dateTo) {
        const to = new Date(dateTo);

        if (Number.isNaN(to.getTime())) {
          return res.status(400).json({
            message: "Invalid dateTo",
          });
        }

        to.setHours(23, 59, 59, 999);
        dateFilter.$lte = to;
      }

      if (
        dateFilter.$gte &&
        dateFilter.$lte &&
        dateFilter.$gte > dateFilter.$lte
      ) {
        return res.status(400).json({
          message: "dateFrom cannot be after dateTo",
        });
      }

      filter.createdAt = dateFilter;
    }

    // Search across beneficiary fields
    if (q && q.trim()) {
      const search = q.trim();

      filter.$or = [
        { beneficiaryId: { $regex: search, $options: "i" } },
        { fullName: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    // 4. Count filtered records
    const totalBeneficiaries = await ProgramBeneficiary.countDocuments(filter);

    // 5. Sorting and pagination
    const direction = sortOrder === "asc" ? 1 : -1;
    const skip = (currentPage - 1) * pageLimit;

    let beneficiaries;

    if (sortBy === "age") {
      beneficiaries = await ProgramBeneficiary.aggregate([
        { $match: filter },
        {
          $addFields: {
            ageMissing: {
              $eq: [{ $ifNull: ["$age", null] }, null],
            },
          },
        },
        {
          $sort: {
            ageMissing: 1,
            age: direction,
            _id: 1,
          },
        },
        { $sort: { ageMissing: 1, age: direction, _id: 1 } },
        { $unset: 'ageMissing' },
        { $skip: skip },
        { $limit: pageLimit },
      ]);

      await ProgramBeneficiary.populate(beneficiaries, [
        { path: "program", select: "programId programName status" },
        { path: "addedBy", select: "fullName email role" },
      ]);
    } else {
      beneficiaries = await ProgramBeneficiary.find(filter)
        .populate("program", "programId programName status")
        .populate("addedBy", "fullName email role")
        .sort({ [sortBy]: direction, _id: 1 })
        .skip(skip)
        .limit(pageLimit);
    }
    return res.status(200).json({
      totalBeneficiaries,
      currentPage,
      totalPages: Math.ceil(totalBeneficiaries / pageLimit),
      limit: pageLimit,
      beneficiaries,
    });
  } catch (error) {
    console.error("Get All Beneficiaries Error:", error);

    return res.status(500).json({
      message: "Failed to fetch beneficiaries",
      error: error.message,
    });
  }
};

export const getBeneficiaryById = async (req, res) => {
  try {
    const beneficiaryId = req.params.beneficiaryId?.trim();

    if (!beneficiaryId) {
      return res.status(400).json({
        message: "Beneficiary ID is required",
      });
    }

    const beneficiary = await ProgramBeneficiary.findOne({
      beneficiaryId,
    })
      .populate("program", "programId programName status")
      .populate("addedBy", "fullName email role");

    if (!beneficiary) {
      return res.status(404).json({
        message: "Beneficiary not found",
      });
    }

    return res.status(200).json({
      message: "Beneficiary details retrieved successfully",
      beneficiary,
    });
  } catch (error) {
    console.error("Get beneficiary by ID error:", error);

    return res.status(500).json({
      message: "Server error while retrieving beneficiary",
    });
  }
};
export const updateBeneficiary = async (req, res) => {
  try {
    const { beneficiaryId } = req.params;

    const beneficiary = await ProgramBeneficiary.findOne({
      beneficiaryId,
    });

    if (!beneficiary) {
      return res.status(404).json({
        message: "Beneficiary not found",
      });
    }

    // Archived records must be restored first
    if (beneficiary.status === "archived") {
      return res.status(400).json({
        message: "Archived beneficiary cannot be updated. Restore first.",
      });
    }

    const {
      fullName,
      age,
      gender,
      phone,
      email,
      address,
      education,
      occupation,
      assistanceDetails,
      status,
    } = req.body;

    // Validate fullName
    if (fullName !== undefined) {
      if (typeof fullName !== "string" || !fullName.trim()) {
        return res.status(400).json({
          message: "Beneficiary name cannot be empty",
        });
      }

      beneficiary.fullName = fullName.trim();
    }

    // Validate age
    if (age !== undefined) {
      if (age === null || age === "") {
        beneficiary.age = undefined;
      } else {
        const parsedAge = Number(age);

        if (!Number.isInteger(parsedAge) || parsedAge < 1) {
          return res.status(400).json({
            message: "Age must be a valid positive integer",
          });
        }

        beneficiary.age = parsedAge;
      }
    }

    // Validate gender
    if (gender !== undefined) {
      if (!["male", "female", "other"].includes(gender)) {
        return res.status(400).json({
          message: "Gender must be male, female or other",
        });
      }

      beneficiary.gender = gender;
    }

    // Validate optional text fields
    const textFields = {
      phone,
      email,
      address,
      education,
      occupation,
      assistanceDetails,
    };

    for (const [field, value] of Object.entries(textFields)) {
      if (value !== undefined) {
        if (typeof value !== "string") {
          return res.status(400).json({
            message: `${field} must be a string`,
          });
        }

        beneficiary[field] =
          field === "email" ? value.trim().toLowerCase() : value.trim();
      }
    }

    // Validate status
    if (status !== undefined) {
      if (!["active", "inactive"].includes(status)) {
        return res.status(400).json({
          message: "Status must be active or inactive",
        });
      }

      beneficiary.status = status;
    }

    await beneficiary.save();

    const updatedBeneficiary = await ProgramBeneficiary.findById(
      beneficiary._id,
    )
      .populate("program", "programId programName")
      .populate("addedBy", "fullName email");

    return res.status(200).json({
      message: "Beneficiary updated successfully",
      beneficiary: updatedBeneficiary,
    });
  } catch (error) {
    console.error("Update beneficiary error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Failed to update beneficiary",
      error: error.message,
    });
  }
};
export const archiveBeneficiary = async (req, res) => {
  try {
    const { beneficiaryId } = req.params;

    const beneficiary = await ProgramBeneficiary.findOne({ beneficiaryId });

    if (!beneficiary) {
      return res.status(404).json({
        message: "Beneficiary not found",
      });
    }

    if (beneficiary.status === "archived") {
      return res.status(400).json({
        message: "Beneficiary is already archived",
      });
    }

    beneficiary.status = "archived";
    await beneficiary.save();

    const updatedBeneficiary = await ProgramBeneficiary.findById(
      beneficiary._id,
    )
      .populate("program", "programId programName status")
      .populate("addedBy", "fullName email role");

    return res.status(200).json({
      message: "Beneficiary archived successfully",
      beneficiary: updatedBeneficiary,
    });
  } catch (error) {
    console.error("Archive beneficiary error:", error);

    return res.status(500).json({
      message: "Server error while archiving beneficiary",
    });
  }
};
export const restoreBeneficiary = async (req, res) => {
  try {
    const { beneficiaryId } = req.params;

    const beneficiary = await ProgramBeneficiary.findOne({ beneficiaryId });

    if (!beneficiary) {
      return res.status(404).json({
        message: "Beneficiary not found",
      });
    }

    if (beneficiary.status !== "archived") {
      return res.status(400).json({
        message: "Only archived beneficiaries can be restored",
      });
    }

    beneficiary.status = "active";
    await beneficiary.save();

    const restoredBeneficiary = await ProgramBeneficiary.findById(
      beneficiary._id,
    )
      .populate("program", "programId programName status")
      .populate("addedBy", "fullName email role");

    return res.status(200).json({
      message: "Beneficiary restored successfully",
      beneficiary: restoredBeneficiary,
    });
  } catch (error) {
    console.error("Restore beneficiary error:", error);

    return res.status(500).json({
      message: "Server error while restoring beneficiary",
    });
  }
};
export const activateBeneficiary = async (req, res) => {
  try {
    const { beneficiaryId } = req.params;

    const beneficiary = await ProgramBeneficiary.findOne({ beneficiaryId });

    if (!beneficiary) {
      return res.status(404).json({
        message: "Beneficiary not found",
      });
    }

    if (beneficiary.status === "archived") {
      return res.status(400).json({
        message: "Archived beneficiary must be restored first",
      });
    }

    if (beneficiary.status === "active") {
      return res.status(400).json({
        message: "Beneficiary is already active",
      });
    }

    beneficiary.status = "active";
    await beneficiary.save();

    const updatedBeneficiary = await ProgramBeneficiary.findById(
      beneficiary._id,
    )
      .populate("program", "programId programName status")
      .populate("addedBy", "fullName email role");

    return res.status(200).json({
      message: "Beneficiary activated successfully",
      beneficiary: updatedBeneficiary,
    });
  } catch (error) {
    console.error("Activate beneficiary error:", error);

    return res.status(500).json({
      message: "Server error while activating beneficiary",
    });
  }
};
export const deactivateBeneficiary = async (req, res) => {
  try {
    const { beneficiaryId } = req.params;

    const beneficiary = await ProgramBeneficiary.findOne({ beneficiaryId });

    if (!beneficiary) {
      return res.status(404).json({
        message: "Beneficiary not found",
      });
    }

    if (beneficiary.status === "archived") {
      return res.status(400).json({
        message: "Archived beneficiary cannot be deactivated",
      });
    }

    if (beneficiary.status === "inactive") {
      return res.status(400).json({
        message: "Beneficiary is already inactive",
      });
    }

    beneficiary.status = "inactive";
    await beneficiary.save();

    const updatedBeneficiary = await ProgramBeneficiary.findById(
      beneficiary._id,
    )
      .populate("program", "programId programName status")
      .populate("addedBy", "fullName email role");

    return res.status(200).json({
      message: "Beneficiary deactivated successfully",
      beneficiary: updatedBeneficiary,
    });
  } catch (error) {
    console.error("Deactivate beneficiary error:", error);

    return res.status(500).json({
      message: "Server error while deactivating beneficiary",
    });
  }
};
