import bcrypt from "bcryptjs";
import User from "../models/User.js";
import MemberDetails from "../models/MemberDetails.js";
// import { generateMemberId } from "../utils/generateMemberId.js";
import mongoose from "mongoose";

import Donation from "../models/Donation.js";
// import Program from "../models/Program.js";






import { generateReceiptNumber } from "../utils/generateReceiptNumber.js";
import Organization from "../models/Organization.js";
import DonationReceipt from "../models/DonationReceipt.js";
import YearlyDonation from "../models/yearlyDonation.js";

// 1. Admin Creates Member
// export const createMember = async (req, res) => {
//   try {
//     const {
//       fullName,
//       email,
//       phoneNumber,
//       bloodGroup,
//       education,
//       address,
//       occupation,
//     } = req.body;

//     if (!fullName || !email) {
//       return res.status(400).json({
//         message: "Please provide fullName and email",
//       });
//     }

//     const normalizedEmail = email.toLowerCase().trim();

//     const existingUser = await User.findOne({
//       email: normalizedEmail,
//     });

//     if (existingUser) {
//       return res.status(409).json({
//         message: "Email already registered",
//       });
//     }

//     const hashedPassword = await bcrypt.hash("12345678", 10);
//     const memberId = await generateMemberId();

//     // Create User document
//     const user = await User.create({
//       fullName: fullName.trim(),
//       email: normalizedEmail,
//       password: hashedPassword,
//       role: "member",
//       status: "active",
//     });

//     try {
//       // Create separate MemberDetails document
//       const memberDetails = await MemberDetails.create({
//         user: user._id,
//         memberId,
//         phoneNumber,
//         bloodGroup,
//         education,
//         address: address || {},
//         occupation,
//         createdBy: req.user._id,
//       });

//       return res.status(201).json({
//         message: "Member created successfully",
//         user: {
//           id: user._id,
//           fullName: user.fullName,
//           email: user.email,
//           role: user.role,
//           status: user.status,
//         },
//         memberDetails,
//         defaultPassword: "12345678",
//       });
//     } catch (error) {
//       // Delete User if MemberDetails creation fails
//       await User.findByIdAndDelete(user._id);
//       throw error;
//     }
//   } catch (error) {
//     console.error("Create member error:", error);

//     if (error.code === 11000) {
//       return res.status(409).json({
//         message: "Email or Member ID already exists",
//       });
//     }

//     return res.status(500).json({
//       message: "Failed to create member",
//       error: error.message,
//     });
//   }
// };











import MemberDetails from "../models/memberDetailsModel.js";
import Organization from "../models/organizationModel.js";
import Donation from "../models/donationModel.js";
import YearlyDonation from "../models/yearlyDonationModel.js";
import DonationReceipt from "../models/donationReceiptModel.js";

import { generateReceiptNumber } from "../utils/generateReceiptNumber.js";

// ============================================
// CREATE DONATION
// ============================================

export const createDonation = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    let result;

    await session.withTransaction(async () => {
      const {
        donorType,
        memberId,
        organization,
        amount,
        paymentMethod,
        donationDate,
        purpose,
      } = req.body;

      // 1. Validate donor type
      if (!["individual", "organization"].includes(donorType)) {
        throw Object.assign(new Error("Invalid donor type"), {
          statusCode: 400,
        });
      }

      // 2. Validate donation amount
      const donationAmount = Number(amount);

      if (
        amount === undefined ||
        amount === null ||
        amount === "" ||
        !Number.isFinite(donationAmount) ||
        donationAmount <= 0
      ) {
        throw Object.assign(
          new Error("Please enter a valid donation amount"),
          { statusCode: 400 }
        );
      }

      // 3. Validate payment method
      const validPaymentMethods = [
        "cash",
        "upi",
        "bank_transfer",
        "cheque",
      ];

      if (!validPaymentMethods.includes(paymentMethod)) {
        throw Object.assign(new Error("Invalid payment method"), {
          statusCode: 400,
        });
      }

      // 4. Validate donation date
      const parsedDate = donationDate
        ? new Date(donationDate)
        : new Date();

      if (Number.isNaN(parsedDate.getTime())) {
        throw Object.assign(new Error("Invalid donation date"), {
          statusCode: 400,
        });
      }

      let validMemberId = null;
      let organizationId = null;
      let member = null;

      // ========================================
      // 5. VALIDATE INDIVIDUAL MEMBER
      // ========================================

      if (donorType === "individual") {
        if (!memberId || typeof memberId !== "string") {
          throw Object.assign(
            new Error("Please select a member"),
            { statusCode: 400 }
          );
        }

        const selectedMemberId = memberId.trim();

        // Support MongoDB _id OR custom ID (MEM001)
        if (mongoose.Types.ObjectId.isValid(selectedMemberId)) {
          member = await MemberDetails.findById(
            selectedMemberId
          ).session(session);
        } else {
          member = await MemberDetails.findOne({
            memberId: selectedMemberId,
          }).session(session);
        }

        if (!member) {
          throw Object.assign(
            new Error("Member not found. Please select a valid member"),
            { statusCode: 404 }
          );
        }

        // Always store MongoDB _id in Donation
        validMemberId = member._id;
      }

      // ========================================
      // 6. VALIDATE ORGANIZATION
      // ========================================

      if (donorType === "organization") {
        if (
          !organization ||
          !mongoose.Types.ObjectId.isValid(organization)
        ) {
          throw Object.assign(
            new Error("Please select a valid organization"),
            { statusCode: 400 }
          );
        }

        const existingOrganization = await Organization.findById(
          organization
        ).session(session);

        if (!existingOrganization) {
          throw Object.assign(
            new Error("Organization not found"),
            { statusCode: 404 }
          );
        }

        organizationId = existingOrganization._id;
      }

      // ========================================
      // 7. CREATE DONATION
      // ========================================

      const [donation] = await Donation.create(
        [
          {
            donorType,
            memberId: validMemberId,
            organization: organizationId,
            amount: donationAmount,
            paymentMethod,
            purpose: purpose?.trim() || "General",
            donationDate: parsedDate,
          },
        ],
        { session }
      );

      // ========================================
      // 8. UPDATE YEARLY DONATION
      // ========================================

      let yearlyDonation = null;
      let permanentIdStatus = null;

      if (donorType === "individual") {
        const year = parsedDate.getFullYear();

        yearlyDonation = await YearlyDonation.findOneAndUpdate(
          {
            memberId: validMemberId,
            year,
          },
          {
            $inc: {
              totalAmount: donationAmount,
              donationCount: 1,
            },
            $setOnInsert: {
              memberId: validMemberId,
              year,
            },
          },
          {
            upsert: true,
            new: true,
            session,
            runValidators: true,
            setDefaultsOnInsert: true,
          }
        );

        // ======================================
        // 9. CALCULATE PERMANENT ID STATUS
        // ======================================

        permanentIdStatus =
          yearlyDonation.totalAmount >= 1200
            ? "completed"
            : "pending";

        // ======================================
        // 10. UPDATE MEMBER DETAILS
        // ======================================

        await MemberDetails.findByIdAndUpdate(
          validMemberId,
          {
            $set: {
              permanentIdStatus,
              yearlyDonationAmount: yearlyDonation.totalAmount,
              yearlyDonationCount: yearlyDonation.donationCount,
            },
          },
          {
            new: true,
            session,
            runValidators: true,
          }
        );
      }

      // ========================================
      // 11. GENERATE RECEIPT NUMBER
      // ========================================

      const receiptNumber = await generateReceiptNumber(session);

      // ========================================
      // 12. CREATE DONATION RECEIPT
      // ========================================

      const [receipt] = await DonationReceipt.create(
        [
          {
            receiptNumber,
            donation: donation._id,
          },
        ],
        { session }
      );

      // ========================================
      // 13. COMPLETED PERMANENT ID COUNT
      // ========================================

      const completedCount = await MemberDetails.countDocuments({
        permanentIdStatus: "completed",
      }).session(session);

      // ========================================
      // 14. PENDING PERMANENT ID COUNT
      // ========================================

      const pendingCount = await MemberDetails.countDocuments({
        permanentIdStatus: "pending",
      }).session(session);

      // ========================================
      // 15. TOTAL PERMANENT ID COUNT
      // ========================================

      const totalCount = await MemberDetails.countDocuments({
        permanentIdStatus: {
          $in: ["completed", "pending"],
        },
      }).session(session);

      // ========================================
      // 16. FINAL RESPONSE DATA
      // ========================================

      result = {
        donation,
        receipt,
        yearlyDonation,
        permanentIdStatus,

        permanentIdCounts: {
          completedCount,
          pendingCount,
          totalCount,
        },
      };
    });

    return res.status(201).json({
      success: true,
      message: "Donation created successfully",
      data: result,
    });

  } catch (error) {
    console.error("Create Donation Error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to create donation",
      error: error.statusCode ? undefined : error.message,
    });

  } finally {
    await session.endSession();
  }
};



// 2. Get All Members with Search, Filters and Pagination
// export const getAllMemberDetails = async (req, res) => {
//   try {
//     const {
//       page = 1,
//       limit = 10,
//       q = "",
//       status,
//       role,
//       bloodGroup,
//       city,
//       district,
//       state,
//       education,
//       occupation,
//       dateFrom,
//       dateTo,
//       createdBy,
//       sortBy = "createdAt",
//       sort = "desc",
//     } = req.query;

//     const pageNumber = Math.max(1, parseInt(page, 10) || 1);
//     const limitNumber = Math.max(1, parseInt(limit, 10) || 10);

//     const allowedSortFields = ["createdAt", "memberId", "fullName", "email"];

//     const selectedSort = allowedSortFields.includes(sortBy)
//       ? sortBy
//       : "createdAt";

//     const sortOrder = sort.toLowerCase() === "asc" ? 1 : -1;

//     // Match MemberDetails fields
//     const memberMatch = {};

//     if (bloodGroup) memberMatch.bloodGroup = bloodGroup;
//     if (education) memberMatch.education = new RegExp(`^${education}$`, "i");
//     if (occupation) memberMatch.occupation = new RegExp(`^${occupation}$`, "i");

//     if (city) memberMatch["address.city"] = new RegExp(`^${city}$`, "i");
//     if (district)
//       memberMatch["address.district"] = new RegExp(`^${district}$`, "i");
//     if (state) memberMatch["address.state"] = new RegExp(`^${state}$`, "i");

//     if (createdBy) {
//       if (!mongoose.Types.ObjectId.isValid(createdBy)) {
//         return res.status(400).json({ message: "Invalid createdBy ID" });
//       }
//       memberMatch.createdBy = new mongoose.Types.ObjectId(createdBy);
//     }

//     if (dateFrom || dateTo) {
//       memberMatch.createdAt = {};

//       if (dateFrom) {
//         const from = new Date(dateFrom);
//         if (Number.isNaN(from.getTime())) {
//           return res.status(400).json({ message: "Invalid dateFrom" });
//         }
//         memberMatch.createdAt.$gte = from;
//       }

//       if (dateTo) {
//         const to = new Date(dateTo);
//         if (Number.isNaN(to.getTime())) {
//           return res.status(400).json({ message: "Invalid dateTo" });
//         }
//         to.setHours(23, 59, 59, 999);
//         memberMatch.createdAt.$lte = to;
//       }
//     }

//     const pipeline = [
//       { $match: memberMatch },
//       {
//         $lookup: {
//           from: User.collection.name,
//           localField: "user",
//           foreignField: "_id",
//           as: "user",
//         },
//       },
//       { $unwind: "$user" },
//     ];

//     // Linked User filters
//     const userMatch = {};

//     if (status) userMatch["user.status"] = status;
//     if (role) userMatch["user.role"] = role;

//     if (q.trim()) {
//       const searchRegex = new RegExp(
//         q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
//         "i",
//       );

//       userMatch.$or = [
//         { memberId: searchRegex },
//         { phoneNumber: searchRegex },
//         { "user.fullName": searchRegex },
//         { "user.email": searchRegex },
//       ];
//     }
//     if (q.trim()) {
//       const searchRegex = new RegExp(
//         q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
//         "i",
//       );

//       userMatch.$or = [
//         // Member details
//         { memberId: searchRegex },
//         { phoneNumber: searchRegex },
//         { bloodGroup: searchRegex },
//         { education: searchRegex },
//         { occupation: searchRegex },

//         // User details
//         { "user.fullName": searchRegex },
//         { "user.email": searchRegex },

//         // Address details
//         { "address.village": searchRegex },
//         { "address.city": searchRegex },
//         { "address.district": searchRegex },
//         { "address.state": searchRegex },
//         { "address.pincode": searchRegex },
//       ];
//     }

//     if (Object.keys(userMatch).length) {
//       pipeline.push({ $match: userMatch });
//     }

//     // Sorting before pagination
//     const sortFieldMap = {
//       createdAt: "createdAt",
//       memberId: "memberId",
//       fullName: "user.fullName",
//       email: "user.email",
//     };

//     pipeline.push({
//       $sort: {
//         [sortFieldMap[selectedSort]]: sortOrder,
//         _id: -1,
//       },
//     });

//     // Total count and paginated data
//     pipeline.push({
//       $facet: {
//         metadata: [{ $count: "totalMembers" }],
//         members: [
//           { $skip: (pageNumber - 1) * limitNumber },
//           { $limit: limitNumber },
//           {
//             $lookup: {
//               from: User.collection.name,
//               localField: "createdBy",
//               foreignField: "_id",
//               as: "createdBy",
//             },
//           },
//           {
//             $unwind: {
//               path: "$createdBy",
//               preserveNullAndEmptyArrays: true,
//             },
//           },
//           {
//             $project: {
//               "user.password": 0,
//               "createdBy.password": 0,
//             },
//           },
//         ],
//       },
//     });

//     const result = await MemberDetails.aggregate(pipeline);

//     const members = result[0]?.members || [];
//     const totalMembers = result[0]?.metadata[0]?.totalMembers || 0;

//     return res.status(200).json({
//       message: "Members fetched successfully",
//       totalMembers,
//       currentPage: pageNumber,
//       totalPages: Math.ceil(totalMembers / limitNumber),
//       limit: limitNumber,
//       members,
//     });
//   } catch (error) {
//     console.error("Get members error:", error);

//     return res.status(500).json({
//       message: "Failed to fetch members",
//       error: error.message,
//     });
//   }
// };



export const getAllMemberDetails = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      q = "",
      status,
      role,
      bloodGroup,
      city,
      district,
      state,
      education,
      occupation,
      dateFrom,
      dateTo,
      createdBy,
      permanentIdStatus,
      sortBy = "createdAt",
      sort = "desc",
      year,
    } = req.query;

    // =========================================
    // 1. PAGINATION
    // =========================================

    const pageNumber = Math.max(1, parseInt(page, 10) || 1);

    const limitNumber = Math.min(
      100,
      Math.max(1, parseInt(limit, 10) || 10)
    );

    // =========================================
    // 2. SORTING
    // =========================================

    const allowedSortFields = [
      "createdAt",
      "memberId",
      "fullName",
      "email",
    ];

    const selectedSort = allowedSortFields.includes(sortBy)
      ? sortBy
      : "createdAt";

    const sortOrder = String(sort).toLowerCase() === "asc" ? 1 : -1;

    const sortFieldMap = {
      createdAt: "createdAt",
      memberId: "memberId",
      fullName: "user.fullName",
      email: "user.email",
    };

    // =========================================
    // 3. REGEX ESCAPE
    // =========================================

    const escapeRegex = (value) =>
      String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    // =========================================
    // 4. YEAR - ASIA/KOLKATA
    // =========================================

    const currentYear = Number(
      new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
      }).format(new Date())
    );

    const selectedYear = year === undefined
      ? currentYear
      : Number(year);

    if (
      !Number.isInteger(selectedYear) ||
      selectedYear < 2000 ||
      selectedYear > 9999
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid donation year",
      });
    }

    const indiaOffset = 330 * 60 * 1000;

    const yearStart = new Date(
      Date.UTC(selectedYear, 0, 1) - indiaOffset
    );

    const yearEnd = new Date(
      Date.UTC(selectedYear + 1, 0, 1) - indiaOffset
    );

    // =========================================
    // 5. MEMBER FILTERS
    // =========================================

    const memberMatch = {};

    if (bloodGroup) {
      memberMatch.bloodGroup = bloodGroup;
    }

    if (education) {
      memberMatch.education = new RegExp(
        `^${escapeRegex(education)}$`,
        "i"
      );
    }

    if (occupation) {
      memberMatch.occupation = new RegExp(
        `^${escapeRegex(occupation)}$`,
        "i"
      );
    }

    if (city) {
      memberMatch["address.city"] = new RegExp(
        `^${escapeRegex(city)}$`,
        "i"
      );
    }

    if (district) {
      memberMatch["address.district"] = new RegExp(
        `^${escapeRegex(district)}$`,
        "i"
      );
    }

    if (state) {
      memberMatch["address.state"] = new RegExp(
        `^${escapeRegex(state)}$`,
        "i"
      );
    }

    // =========================================
    // 6. CREATED BY FILTER
    // =========================================

    if (createdBy) {
      if (!mongoose.Types.ObjectId.isValid(createdBy)) {
        return res.status(400).json({
          success: false,
          message: "Invalid createdBy ID",
        });
      }

      memberMatch.createdBy = new mongoose.Types.ObjectId(createdBy);
    }

    // =========================================
    // 7. DATE FILTER
    // =========================================

    if (dateFrom || dateTo) {
      memberMatch.createdAt = {};

      if (dateFrom) {
        const from = new Date(dateFrom);

        if (Number.isNaN(from.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid dateFrom",
          });
        }

        memberMatch.createdAt.$gte = from;
      }

      if (dateTo) {
        const to = new Date(dateTo);

        if (Number.isNaN(to.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid dateTo",
          });
        }

        to.setHours(23, 59, 59, 999);

        memberMatch.createdAt.$lte = to;
      }
    }

    // =========================================
    // 8. PERMANENT ID STATUS VALIDATION
    // =========================================

    const selectedPermanentStatus = permanentIdStatus
      ? String(permanentIdStatus).toLowerCase()
      : "";

    if (
      selectedPermanentStatus &&
      !["completed", "pending"].includes(selectedPermanentStatus)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid permanentIdStatus",
      });
    }

    // =========================================
    // 9. MAIN AGGREGATION PIPELINE
    // =========================================

    const pipeline = [
      // MEMBER FILTER
      {
        $match: memberMatch,
      },

      // USER LOOKUP
      {
        $lookup: {
          from: User.collection.name,
          localField: "user",
          foreignField: "_id",
          as: "user",
        },
      },

      {
        $unwind: "$user",
      },

      // USER FILTERS
      ...(() => {
        const userMatch = {};

        if (status) {
          userMatch["user.status"] = status;
        }

        if (role) {
          userMatch["user.role"] = role;
        }

        if (String(q).trim()) {
          const searchRegex = new RegExp(
            escapeRegex(String(q).trim()),
            "i"
          );

          userMatch.$or = [
            { memberId: searchRegex },
            { "user.fullName": searchRegex },
            { "user.email": searchRegex },
            { phoneNumber: searchRegex },
            { bloodGroup: searchRegex },
            { education: searchRegex },
            { occupation: searchRegex },
            { "address.village": searchRegex },
            { "address.city": searchRegex },
            { "address.district": searchRegex },
            { "address.state": searchRegex },
            { "address.pincode": searchRegex },
          ];
        }

        return Object.keys(userMatch).length
          ? [{ $match: userMatch }]
          : [];
      })(),

      // =====================================
      // 10. CURRENT YEAR DONATION LOOKUP
      // =====================================

      {
        $lookup: {
          from: Donation.collection.name,

          let: {
            memberDocumentId: "$_id",
          },

          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    {
                      $eq: [
                        "$memberId",
                        "$$memberDocumentId",
                      ],
                    },
                    {
                      $gte: ["$donationDate", yearStart],
                    },
                    {
                      $lt: ["$donationDate", yearEnd],
                    },
                  ],
                },

                donorType: "individual",

                isArchived: { $ne: true },
              },
            },

            // CALCULATE YEARLY AMOUNT AND COUNT
            {
              $group: {
                _id: null,

                totalAmount: {
                  $sum: {
                    $ifNull: ["$amount", 0],
                  },
                },

                donationCount: {
                  $sum: 1,
                },
              },
            },
          ],

          as: "yearlyDonationSummary",
        },
      },

      // =====================================
      // 11. YEARLY DONATION FIELDS
      // =====================================

      {
        $addFields: {
          yearlyDonationAmount: {
            $ifNull: [
              {
                $arrayElemAt: [
                  "$yearlyDonationSummary.totalAmount",
                  0,
                ],
              },
              0,
            ],
          },

          yearlyDonationCount: {
            $ifNull: [
              {
                $arrayElemAt: [
                  "$yearlyDonationSummary.donationCount",
                  0,
                ],
              },
              0,
            ],
          },
        },
      },

      // =====================================
      // 12. PERMANENT ID STATUS
      // ₹1200 OR MORE = COMPLETED
      // =====================================

      {
        $addFields: {
          permanentIdStatus: {
            $cond: [
              {
                $gte: ["$yearlyDonationAmount", 1200],
              },
              "completed",
              "pending",
            ],
          },
        },
      },

      // =====================================
      // 13. FACET
      // =====================================

      {
        $facet: {
          // DASHBOARD STATISTICS
          // Not affected by permanentIdStatus filter
          stats: [
            {
              $group: {
                _id: null,

                totalMembers: {
                  $sum: 1,
                },

                permanentIdCompleted: {
                  $sum: {
                    $cond: [
                      {
                        $eq: ["$permanentIdStatus", "completed"],
                      },
                      1,
                      0,
                    ],
                  },
                },

                permanentIdPending: {
                  $sum: {
                    $cond: [
                      {
                        $eq: ["$permanentIdStatus", "pending"],
                      },
                      1,
                      0,
                    ],
                  },
                },

                totalYearlyDonationAmount: {
                  $sum: "$yearlyDonationAmount",
                },

                totalYearlyDonationCount: {
                  $sum: "$yearlyDonationCount",
                },
              },
            },

            {
              $project: {
                _id: 0,
                totalMembers: 1,
                permanentIdCompleted: 1,
                totalYearlyDonationAmount: 1,
                totalYearlyDonationCount: 1,
              },
            },
          ],

          // FILTERED MEMBERS COUNT
          metadata: [
            ...(selectedPermanentStatus
              ? [
                  {
                    $match: {
                      permanentIdStatus: selectedPermanentStatus,
                    },
                  },
                ]
              : []),

            {
              $count: "totalMembers",
            },
          ],

          // PAGINATED MEMBER LIST
          members: [
            ...(selectedPermanentStatus
              ? [
                  {
                    $match: {
                      permanentIdStatus: selectedPermanentStatus,
                    },
                  },
                ]
              : []),

            {
              $sort: {
                [sortFieldMap[selectedSort]]: sortOrder,
                _id: -1,
              },
            },

            {
              $skip: (pageNumber - 1) * limitNumber,
            },

            {
              $limit: limitNumber,
            },

            // CREATED BY LOOKUP
            {
              $lookup: {
                from: User.collection.name,
                localField: "createdBy",
                foreignField: "_id",
                as: "createdBy",
              },
            },

            {
              $unwind: {
                path: "$createdBy",
                preserveNullAndEmptyArrays: true,
              },
            },

            // FINAL PROJECTION
            {
              $project: {
                "user.password": 0,
                "createdBy.password": 0,
                yearlyDonationSummary: 0,
              },
            },
          ],
        },
      },
    ];

    // =========================================
    // 14. EXECUTE AGGREGATION
    // =========================================

    const result = await MemberDetails.aggregate(pipeline);

    const data = result[0] || {};

    const members = data.members || [];

    const stats = data.stats[0] || {
      totalMembers: 0,
      permanentIdCompleted: 0,
      totalYearlyDonationAmount: 0,
      totalYearlyDonationCount: 0,
    };

    const filteredTotalMembers =
      data.metadata[0]?.totalMembers || 0;

    // =========================================
    // 15. FINAL RESPONSE
    // =========================================

    return res.status(200).json({
      success: true,
      message: "Members fetched successfully",

      // SELECTED YEAR
      year: selectedYear,

      // DASHBOARD STATISTICS
      totalMembers: stats.totalMembers,

      permanentIdCompleted: stats.permanentIdCompleted,

      totalYearlyDonationAmount:
        stats.totalYearlyDonationAmount,

      totalYearlyDonationCount:
        stats.totalYearlyDonationCount,

      // FILTERED PAGINATION

      currentPage: pageNumber,

      totalPages: Math.ceil(
        filteredTotalMembers / limitNumber
      ),

      limit: limitNumber,

      // MEMBER LIST
      members,
    });

  } catch (error) {
    console.error("Get members error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch members",
      error: error.message,
    });
  }
};



// 3. Get Member By ID
export const getMemberDetailsById = async (req, res) => {
  try {
    const member = await MemberDetails.findById(req.params.id)
      .populate("user", "fullName email role status")
      .populate("createdBy", "fullName email");

    if (!member) {
      return res.status(404).json({
        message: "Member not found",
      });
    }

    return res.status(200).json({
      message: "Member details fetched successfully",
      member,
    });
  } catch (error) {
    console.error("Get member error:", error);

    return res.status(500).json({
      message: "Failed to fetch member details",
      error: error.message,
    });
  }
};

// 4. Update Member Details
export const updateMemberDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      fullName,
      email,
      phoneNumber,
      bloodGroup,
      education,
      address,
      occupation,
    } = req.body;

    const member = await MemberDetails.findById(id);

    if (!member) {
      return res.status(404).json({
        message: "Member not found",
      });
    }

    // Update linked User fields
    const userUpdates = {};

    if (fullName !== undefined) {
      userUpdates.fullName = fullName.trim();
    }

    if (email !== undefined) {
      const normalizedEmail = email.toLowerCase().trim();

      const existingUser = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: member.user },
      });

      if (existingUser) {
        return res.status(409).json({
          message: "Email already registered",
        });
      }

      userUpdates.email = normalizedEmail;
    }

    if (Object.keys(userUpdates).length > 0) {
      await User.findByIdAndUpdate(
        member.user,
        { $set: userUpdates },
        {
          returnDocument: "after",
          runValidators: true,
        },
      );
    }

    // Update MemberDetails fields
    const memberUpdates = {};

    if (phoneNumber !== undefined) {
      memberUpdates.phoneNumber = phoneNumber;
    }

    if (bloodGroup !== undefined) {
      memberUpdates.bloodGroup = bloodGroup;
    }

    if (education !== undefined) {
      memberUpdates.education = education;
    }

    if (occupation !== undefined) {
      memberUpdates.occupation = occupation;
    }

    // Update address fields individually
    if (address !== undefined) {
      if (
        typeof address !== "object" ||
        address === null ||
        Array.isArray(address)
      ) {
        return res.status(400).json({
          message: "Address must be an object",
        });
      }

      const allowedAddressFields = [
        "village",
        "city",
        "district",
        "state",
        "pincode",
      ];

      for (const field of allowedAddressFields) {
        if (address[field] !== undefined) {
          memberUpdates[`address.${field}`] = address[field];
        }
      }
    }

    if (Object.keys(memberUpdates).length > 0) {
      await MemberDetails.findByIdAndUpdate(
        id,
        { $set: memberUpdates },
        {
          returnDocument: "after",
          runValidators: true,
        },
      );
    }

    // Fetch updated member details
    const updatedMember = await MemberDetails.findById(id)
      .populate("user", "fullName email role status")
      .populate("createdBy", "fullName email");

    return res.status(200).json({
      message: "Member details updated successfully",
      member: updatedMember,
    });
  } catch (error) {
    console.error("Update member error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    return res.status(500).json({
      message: "Failed to update member details",
      error: error.message,
    });
  }
};
