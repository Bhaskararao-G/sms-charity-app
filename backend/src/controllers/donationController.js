import mongoose from "mongoose";
import Donation from "../models/Donation.js";
import DonationReceipt from "../models/DonationReceipt.js";
import User from "../models/User.js";
import MemberDetails from "../models/MemberDetails.js";
import Organization from "../models/Organization.js";
import { generateReceiptNumber } from "../utils/generateReceiptNumber.js";
import PDFDocument from "pdfkit";
import { activeAllocationTotal } from "../utils/donationFunding.js";
import { recordDashboardActivity } from "../utils/dashboardActivity.js";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const logoPath = path.resolve(__dirname, "../../assets/sms-logo.png");

async function recordDonationChange(action, donation, actor, { session, receiptNumber, donorName } = {}) {
  try {
    if (!donorName) {
      const donor = donation.donorType === "individual"
        ? await User.findById(donation.user).select("fullName").session(session ?? null)
        : await Organization.findById(donation.organization).select("name").session(session ?? null);
      donorName = donor?.fullName || donor?.name;
    }
    if (!receiptNumber) {
      const receipt = await DonationReceipt.findOne({ donation: donation._id }).select("receiptNumber").session(session ?? null);
      receiptNumber = receipt?.receiptNumber;
    }
    await recordDashboardActivity({
      type: `donation.${action}`, recordId: donation._id, actor,
      name: donorName || receiptNumber || "Donation", code: receiptNumber, amount: donation.amount,
    }, session);
  } catch (error) {
    if (session) throw error;
    console.error("Failed to prepare donation activity:", error.message);
  }
}

// Create Donation
export const createDonation = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    let result;

    await session.withTransaction(async () => {
      const {
        donorType,
        user,
        organization,
        amount,
        paymentMethod,
        donationDate,
      } = req.body;

      if (!["individual", "organization"].includes(donorType)) {
        throw Object.assign(new Error("Invalid donor type"), {
          statusCode: 400,
        });
      }

      if (
        amount === undefined ||
        amount === null ||
        amount === "" ||
        !Number.isFinite(Number(amount)) ||
        Number(amount) <= 0
      ) {
        throw Object.assign(new Error("Please enter a valid donation amount"), {
          statusCode: 400,
        });
      }

      const validPaymentMethods = ["cash", "upi", "bank_transfer", "cheque"];

      if (!validPaymentMethods.includes(paymentMethod)) {
        throw Object.assign(new Error("Invalid payment method"), {
          statusCode: 400,
        });
      }

      let donorData = {};
      let donorName;
      // Individual donor: user is User collection _id
      if (donorType === "individual") {
        if (!mongoose.Types.ObjectId.isValid(user || "")) {
          throw Object.assign(
            new Error("Please select a valid individual user"),
            { statusCode: 400 },
          );
        }

        const existingUser = await User.findById(user).session(session);

        if (!existingUser) {
          throw Object.assign(new Error("User not found"), { statusCode: 404 });
        }

        if (
          
          existingUser.status !== "active"
        ) {
          throw Object.assign(
            new Error("Please select an active member account"),
            { statusCode: 400 },
          );
        }

        donorData.user = existingUser._id;
        donorName = existingUser.fullName;
      }

      // Organization donor
      if (donorType === "organization") {
        if (!mongoose.Types.ObjectId.isValid(organization || "")) {
          throw Object.assign(new Error("Please select a valid organization"), {
            statusCode: 400,
          });
        }

        const existingOrganization =
          await Organization.findById(organization).session(session);

        if (!existingOrganization) {
          throw Object.assign(new Error("Organization not found"), {
            statusCode: 404,
          });
        }

        donorData.organization = existingOrganization._id;
        donorName = existingOrganization.name;
      }

      const parsedDate = donationDate ? new Date(donationDate) : new Date();

      if (Number.isNaN(parsedDate.getTime())) {
        throw Object.assign(new Error("Invalid donation date"), {
          statusCode: 400,
        });
      }

      const [donation] = await Donation.create(
        [
          {
            donorType,
            ...donorData,
            amount: Number(amount),
            paymentMethod,
            purpose: "General",
            donationDate: parsedDate,
          },
        ],
        { session },
      );

      const receiptNumber = await generateReceiptNumber(session);

      const [receipt] = await DonationReceipt.create(
        [
          {
            receiptNumber,
            donation: donation._id,
          },
        ],
        { session },
      );

      await recordDonationChange("recorded", donation, req.user._id, { session, receiptNumber, donorName });
      result = { donation, receipt };
    });

    return res.status(201).json({
      message: "Donation created successfully",
      ...result,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      message: error.statusCode ? error.message : "Failed to create donation",
      error: error.statusCode ? undefined : error.message,
    });
  } finally {
    await session.endSession();
  }
};

// Update Donation

export const updateDonation = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid donation ID" });
    }

    const {
      donorType,
      user,
      organization,
      amount,
      paymentMethod,
      donationDate,
    } = req.body;

    const donation = await Donation.findById(id);

    if (!donation) {
      return res.status(404).json({ message: "Donation not found" });
    }

    // Update donor
    const newDonorType = donorType ?? donation.donorType;

    if (!["individual", "organization"].includes(newDonorType)) {
      return res.status(400).json({ message: "Invalid donor type" });
    }

    if (newDonorType === "individual") {
      if (!mongoose.Types.ObjectId.isValid(user || "")) {
        return res.status(400).json({
          message: "Please select a valid individual user",
        });
      }

      const existingUser = await User.findById(user);

      if (!existingUser) {
        return res.status(404).json({ message: "User not found" });
      }

      if (existingUser.status !== "active") {
        return res.status(400).json({
          message: "Please select an active user account",
        });
      }

      donation.donorType = "individual";
      donation.user = existingUser._id;
      donation.organization = null;
    }

    if (newDonorType === "organization") {
      if (!mongoose.Types.ObjectId.isValid(organization || "")) {
        return res.status(400).json({
          message: "Please select a valid organization",
        });
      }

      const existingOrganization =
        await Organization.findById(organization);

      if (!existingOrganization) {
        return res.status(404).json({
          message: "Organization not found",
        });
      }

      donation.donorType = "organization";
      donation.organization = existingOrganization._id;
      donation.user = null;
    }

    // Update amount
    if (amount !== undefined) {
      if (
        amount === "" ||
        !Number.isFinite(Number(amount)) ||
        Number(amount) <= 0
      ) {
        return res.status(400).json({
          message: "Please enter a valid donation amount",
        });
      }

      const allocated = await activeAllocationTotal({
        donation: donation._id,
      });

      if (Number(amount) < Number(allocated.toFixed(2))) {
        return res.status(409).json({
          message: "Donation amount cannot be less than allocated funds",
        });
      }

      donation.amount = Number(amount);
    }

    // Update payment method
    if (paymentMethod !== undefined) {
      const validPaymentMethods = [
        "cash",
        "upi",
        "bank_transfer",
        "cheque",
      ];

      if (!validPaymentMethods.includes(paymentMethod)) {
        return res.status(400).json({
          message: "Invalid payment method",
        });
      }

      donation.paymentMethod = paymentMethod;
    }

    // Update donation date
    if (donationDate !== undefined) {
      const parsedDate = new Date(donationDate);

      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          message: "Invalid donation date",
        });
      }

      donation.donationDate = parsedDate;
    }

    const receipt = await DonationReceipt.findOne({
      donation: donation._id,
    });

    if (!receipt) {
      return res.status(404).json({
        message: "Receipt not found for this donation",
      });
    }

    await donation.save();

    await recordDonationChange(
      "updated",
      donation,
      req.user._id,
      { receiptNumber: receipt.receiptNumber }
    );

    return res.status(200).json({
      message: "Donation updated successfully",
      donation,
      receipt,
    });
  } catch (error) {
    if (error.name === "VersionError") {
      return res.status(409).json({
        message: "Donation changed while saving. Reload and try again.",
      });
    }

    return res.status(500).json({
      message: "Failed to update donation",
      error: error.message,
    });
  }
};


export const getDonations = async (req, res) => {
  try {
    const {
      q,
      status,
      donorType,
      member,
      organization,
      paymentMethod,
      dateFrom,
      dateTo,
      minAmount,
      maxAmount,
      page = 1,
      limit = 10,
    } = req.query;

    // Validate pagination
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

    // Validate incompatible filters
    if (member && (donorType === "organization" || organization)) {
      return res.status(400).json({
        message: "Member filter cannot be combined with organization filters",
      });
    }

    if (organization && (donorType === "individual" || member)) {
      return res.status(400).json({
        message:
          "Organization filter cannot be combined with individual or member filters",
      });
    }

    if (status && !["active", "archived"].includes(status)) {
      return res.status(400).json({ message: "Invalid donation status" });
    }

    if (donorType && !["individual", "organization"].includes(donorType)) {
      return res.status(400).json({ message: "Invalid donor type" });
    }

    if (
      paymentMethod &&
      !["cash", "upi", "bank_transfer", "cheque"].includes(paymentMethod)
    ) {
      return res.status(400).json({ message: "Invalid payment method" });
    }

    // Validate ObjectIds
    if (member && !mongoose.Types.ObjectId.isValid(member)) {
      return res.status(400).json({ message: "Invalid member ID" });
    }

    if (organization && !mongoose.Types.ObjectId.isValid(organization)) {
      return res.status(400).json({ message: "Invalid organization ID" });
    }

    // Build donation query
    const filter = {};

    if (status) filter.status = status;
    if (donorType) filter.donorType = donorType;
    if (paymentMethod) filter.paymentMethod = paymentMethod;
    if (organization) filter.organization = organization;

    // MemberDetails ID -> User ID -> Donation.user
    if (member) {
      const memberDetails = await MemberDetails.findById(member).select("user");

      if (!memberDetails) {
        return res.status(200).json({
          totalDonations: 0,
          currentPage,
          totalPages: 0,
          donations: [],
        });
      }

      filter.user = memberDetails.user;
      filter.donorType = "individual";
    }

    // Donation date range
    if (dateFrom || dateTo) {
      filter.donationDate = {};

      if (dateFrom) {
        const from = new Date(dateFrom);
        if (Number.isNaN(from.getTime())) {
          return res.status(400).json({ message: "Invalid dateFrom" });
        }
        filter.donationDate.$gte = from;
      }

      if (dateTo) {
        const to = new Date(dateTo);
        if (Number.isNaN(to.getTime())) {
          return res.status(400).json({ message: "Invalid dateTo" });
        }
        to.setHours(23, 59, 59, 999);
        filter.donationDate.$lte = to;
      }
    }

    // Amount range
    if (minAmount !== undefined || maxAmount !== undefined) {
      filter.amount = {};

      if (minAmount !== undefined) {
        if (!Number.isFinite(Number(minAmount)) || Number(minAmount) < 0) {
          return res.status(400).json({ message: "Invalid minAmount" });
        }
        filter.amount.$gte = Number(minAmount);
      }

      if (maxAmount !== undefined) {
        if (!Number.isFinite(Number(maxAmount)) || Number(maxAmount) < 0) {
          return res.status(400).json({ message: "Invalid maxAmount" });
        }
        filter.amount.$lte = Number(maxAmount);
      }

      if (
        filter.amount.$gte !== undefined &&
        filter.amount.$lte !== undefined &&
        filter.amount.$gte > filter.amount.$lte
      ) {
        return res.status(400).json({
          message: "minAmount cannot be greater than maxAmount",
        });
      }
    }

    // Literal substring search across related collections
    if (q && q.trim()) {
      const escapedQ = q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escapedQ, "i");

      const [receipts, users, members, organizations] = await Promise.all([
        DonationReceipt.find({ receiptNumber: regex }).select("donation"),
        User.find({
          $or: [{ fullName: regex }, { email: regex }],
        }).select("_id"),
        MemberDetails.find({ memberId: regex }).select("user"),
        Organization.find({ name: regex }).select("_id"),
      ]);

      const matchingDonationIds = receipts.map((r) => r.donation);
      const matchingUserIds = [
        ...users.map((u) => u._id),
        ...members.map((m) => m.user),
      ];
      const matchingOrganizationIds = organizations.map((o) => o._id);

      const searchConditions = [
        { _id: { $in: matchingDonationIds } },
        { user: { $in: matchingUserIds }, donorType: "individual" },
        {
          organization: { $in: matchingOrganizationIds },
          donorType: "organization",
        },
      ];

      filter.$and = [...(filter.$and || []), { $or: searchConditions }];
    }
// Active donation summary (independent of table filters)
const summary = await Donation.aggregate([
  {
    $match: { status: "active" },
  },
  {
    $group: {
      _id: "$donorType",
      count: { $sum: 1 },
      amount: { $sum: "$amount" },
    },
  },
]);

const individualSummary = summary.find(
  (item) => item._id === "individual"
) || { count: 0, amount: 0 };

const organizationSummary = summary.find(
  (item) => item._id === "organization"
) || { count: 0, amount: 0 };

const donationSummary = {
  totalCount:
    individualSummary.count + organizationSummary.count,
  totalAmount:
    individualSummary.amount + organizationSummary.amount,
  individualCount: individualSummary.count,
  individualAmount: individualSummary.amount,
  organizationCount: organizationSummary.count,
  organizationAmount: organizationSummary.amount,
};
    const skip = (currentPage - 1) * pageLimit;

    const [donations, totalDonations] = await Promise.all([
      Donation.find(filter)
        .populate("user", "fullName email role status")
        .populate("organization", "name")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageLimit),
      Donation.countDocuments(filter),
    ]);

    const donationIds = donations.map((d) => d._id);

    const receipts = await DonationReceipt.find({
      donation: { $in: donationIds },
    }).select("receiptNumber donation");

    const receiptMap = new Map(
      receipts.map((receipt) => [
        receipt.donation.toString(),
        receipt.receiptNumber,
      ]),
    );

    const donationList = donations.map((donation) => ({
      ...donation.toObject(),
      receiptNumber: receiptMap.get(donation._id.toString()) || null,
    }));

    return res.status(200).json({
      totalDonations,
      summary: donationSummary,
      currentPage,
      totalPages: Math.ceil(totalDonations / pageLimit),
      limit: pageLimit,
      donations: donationList,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch donations",
      error: error.message,
    });
  }
};

// Get Single Donation
export const getDonationById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid donation ID",
      });
    }

    const donation = await Donation.findById(id)
      .populate("user", "fullName email role status")
      .populate("organization", "name");

    if (!donation) {
      return res.status(404).json({
        message: "Donation not found",
      });
    }

    const receipt = await DonationReceipt.findOne({
      donation: donation._id,
    });

    return res.status(200).json({
      message: "Donation fetched successfully",
      donation: {
        ...donation.toObject(),
        receiptNumber: receipt?.receiptNumber || null,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch donation",
      error: error.message,
    });
  }
};

// Get Donation Receipt
export const getDonationReceipt = async (req, res) => {
  try {
    const { receiptNumber } = req.params;

    const receipt = await DonationReceipt.findOne({
      receiptNumber,
    }).populate({
      path: "donation",
      populate: [
        {
          path: "user",
          select: "fullName email role status",
        },
        {
          path: "organization",
          select: "name",
        },
      ],
    });

    if (!receipt) {
      return res.status(404).json({
        message: "Receipt not found",
      });
    }

    return res.status(200).json({
      message: "Receipt fetched successfully",
      receipt,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch receipt",
      error: error.message,
    });
  }
};



// Download Professional Donation Receipt PDF

export const downloadDonationReceipt = async (req, res) => {
  try {
    const { receiptNumber } = req.params;

    const receipt = await DonationReceipt.findOne({
      receiptNumber,
    }).populate({
      path: "donation",
      populate: [
        { path: "user", select: "fullName email role status" },
        { path: "organization", select: "name" },
      ],
    });

    if (!receipt || !receipt.donation) {
      return res.status(404).json({
        message: "Receipt or associated donation not found",
      });
    }

    const donation = receipt.donation;
    const memberUser = donation.user;

    const memberDetails = memberUser
      ? await MemberDetails.findOne({ user: memberUser._id })
      : null;

    const donorName =
      donation.donorType === "individual"
        ? memberUser?.fullName
        : donation.organization?.name;

    const formatAmount = (amount) =>
      `Rs. ${Number(amount).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;

    const formatDate = (date) =>
      new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      });

    const paymentLabels = {
      cash: "Cash",
      upi: "UPI",
      bank_transfer: "Bank Transfer",
      cheque: "Cheque",
    };

     const doc = new PDFDocument({
      size: "A4",
      margins: { top: 25, bottom: 25, left: 40, right: 40 },
    });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${receiptNumber}.pdf"`
    );

    doc.pipe(res);

    const pageWidth = doc.page.width;
    const left = 40;
    const right = pageWidth - 40;
    const contentWidth = right - left;

    // HEADER
    // HEADER
doc.roundedRect(left, 25, contentWidth, 65, 8).fill("#eff6ff");

const logoWidth = 48;
const logoHeight = 48;
const logoX = left + 95;
const logoY = 33;

doc.image(logoPath, logoX, logoY, {
  fit: [logoWidth, logoHeight],
});

doc
  .fillColor("#ffffff")
  .font("Helvetica-Bold")
  .fontSize(21)
  .fillColor("#1e3a8a")
  .text("SMS", logoX + 130, 39);


    doc
      .font("Helvetica")
      .fontSize(14)
      .fillColor("#1e3a8a")
      .text("Special Message To Society", left, 66, {
        width: contentWidth,
        align: "center",
      });

    doc
      .font("Helvetica-Bold")
      .fontSize(16)
      .fillColor("#1e3a8a")
      .text("DONATION RECEIPT", left, 115, {
        width: contentWidth,
        align: "center",
      });

    // RECEIPT INFORMATION
    let y = 150;

    doc.roundedRect(left, y, contentWidth, 55, 7).fill("#eff6ff");

    doc.fillColor("#374151").font("Helvetica-Bold").fontSize(9);
    doc.text("RECEIPT NUMBER", left + 15, y + 11);
    doc.text("RECEIPT DATE", left + 300, y + 11);

    doc
      .font("Helvetica")
      .fontSize(10)
      .fillColor("#111827")
      .text(receipt.receiptNumber, left + 15, y + 30);

    doc.text(formatDate(receipt.receiptDate || new Date()), left + 300, y + 30);

    // DONOR DETAILS
    y += 75;

    const drawSection = (title) => {
      doc
        .font("Helvetica-Bold")
        .fontSize(11)
        .fillColor("#1e3a8a")
        .text(title, left, y);

      y += 20;

      doc
        .moveTo(left, y)
        .lineTo(right, y)
        .strokeColor("#d1d5db")
        .lineWidth(1)
        .stroke();

      y += 12;
    };

    const drawRow = (label, value) => {
      doc
        .font("Helvetica-Bold")
        .fontSize(9)
        .fillColor("#4b5563")
        .text(label, left + 8, y, { width: 125 });

      doc
        .font("Helvetica")
        .fontSize(10)
        .fillColor("#111827")
        .text(String(value || "N/A"), left + 145, y, {
          width: contentWidth - 155,
        });

      y += 20;
    };

    drawSection("DONOR DETAILS");

    drawRow(
      "Donor Type",
      donation.donorType === "individual" ? "Individual" : "Organization"
    );

    drawRow("Donor Name", donorName);

    if (donation.donorType === "individual" && memberDetails) {
      drawRow("Member ID", memberDetails.memberId);
      drawRow("Email", memberUser?.email);
      drawRow("Phone", memberDetails.phoneNumber);
    }

    // DONATION DETAILS
    y += 5;
    drawSection("DONATION DETAILS");

    drawRow("Amount", formatAmount(donation.amount));
    drawRow(
      "Payment Method",
      paymentLabels[donation.paymentMethod] || donation.paymentMethod
    );
    drawRow("Purpose", donation.purpose);
    drawRow("Donation Date", formatDate(donation.donationDate));

    // TOTAL AMOUNT
    y += 5;

    doc.roundedRect(left, y, contentWidth, 52, 7).fill("#ecfdf5");

    doc
      .font("Helvetica-Bold")
      .fontSize(9)
      .fillColor("#047857")
      .text("TOTAL DONATION AMOUNT", left + 15, y + 9);

    doc
      .font("Helvetica-Bold")
      .fontSize(17)
      .fillColor("#047857")
      .text(formatAmount(donation.amount), left + 15, y + 25);

    // THANK YOU
    y += 70;

    doc
      .font("Helvetica-Bold")
      .fontSize(12)
      .fillColor("#1e3a8a")
      .text("Thank You!", left, y, {
        width: contentWidth,
        align: "center",
      });

    doc
      .font("Helvetica")
      .fontSize(9)
      .fillColor("#4b5563")
      .text(
        "Thank you for your generous contribution! Your support helps us make a positive difference.",
        left + 15,
        y + 20,
        {
          width: contentWidth - 30,
          align: "center",
        }
      );

    // AUTHORIZED SIGNATURE
    y += 65;

    doc
      .moveTo(right - 150, y)
      .lineTo(right, y)
      .strokeColor("#6b7280")
      .stroke();

    doc
      .font("Helvetica")
      .fontSize(9)
      .fillColor("#374151")
      .text("Authorized Signature", right - 150, y + 6, {
        width: 150,
        align: "center",
      });

    // FOOTER
    doc
      .fontSize(8)
      .fillColor("#6b7280")
      .text(
        "This is a computer-generated donation receipt.",
        left,
        doc.page.height - 35,
        {
          width: contentWidth,
          align: "center",
        }
      );

    doc.end();
  } catch (error) {
    console.error("Download Donation Receipt Error:", error);

    if (!res.headersSent) {
      return res.status(500).json({
        message: "Failed to download receipt",
        error: error.message,
      });
    }

    res.end();
  }
};


// Archive Donation
export const archiveDonation = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid donation ID",
      });
    }

    const donation = await Donation.findById(id);

    if (!donation) {
      return res.status(404).json({
        message: "Donation not found",
      });
    }

    if (donation.status === "archived") {
      return res.status(400).json({
        message: "Donation is already archived",
      });
    }

    if (await activeAllocationTotal({ donation: donation._id })) {
      return res.status(409).json({ message: "A donation with allocated funds cannot be archived" });
    }
    donation.status = "archived";
    await donation.save();
    await recordDonationChange("archived", donation, req.user._id);

    return res.status(200).json({
      message: "Donation archived successfully",
      donation,
    });
  } catch (error) {
    if (error.name === "VersionError") {
      return res.status(409).json({ message: "Donation changed while saving. Reload and try again." });
    }
    return res.status(500).json({
      message: "Failed to archive donation",
      error: error.message,
    });
  }
};
// Activate Archived Donation
export const activateDonation = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid donation ID",
      });
    }

    const donation = await Donation.findById(id);

    if (!donation) {
      return res.status(404).json({
        message: "Donation not found",
      });
    }

    if (donation.status === "active") {
      return res.status(400).json({
        message: "Donation is already active",
      });
    }

    donation.status = "active";
    await donation.save();
    await recordDonationChange("restored", donation, req.user._id);

    return res.status(200).json({
      message: "Donation activated successfully",
      donation,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to activate donation",
      error: error.message,
    });
  }
};
