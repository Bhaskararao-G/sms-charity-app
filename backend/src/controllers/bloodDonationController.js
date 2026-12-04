
import mongoose from "mongoose";
import BloodDonation from "../models/BloodDonation.js";
import MemberDetails from "../models/MemberDetails.js";

// Populate donor and creator details
const populateBloodDonation = (query) =>
  query
    .populate({
      path: "donor",
      select: "memberId phoneNumber bloodGroup user",
      populate: {
        path: "user",
        select: "fullName email",
      },
    })
    .populate("createdBy", "fullName email");

// Create Blood Donation
export const createBloodDonation = async (req, res) => {
  try {
    const {
      donor,
      beneficiaryName,
      units,
      donationDate,
      hospitalName,
      notes,
    } = req.body;

    if (!donor || !beneficiaryName || !donationDate) {
      return res.status(400).json({
        message: "Donor, beneficiary name and donation date are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(donor)) {
      return res.status(400).json({
        message: "Invalid donor",
      });
    }

    const donorExists = await MemberDetails.findById(donor);

    if (!donorExists) {
      return res.status(400).json({
        message: "Selected donor not found",
      });
    }

    const parsedDate = new Date(donationDate);

    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        message: "Invalid donation date",
      });
    }

    // Units are optional
    if (
      units !== undefined &&
      units !== "" &&
      (!Number.isFinite(Number(units)) || Number(units) < 1)
    ) {
      return res.status(400).json({
        message: "Units must be a valid number greater than or equal to 1",
      });
    }

    const donation = await BloodDonation.create({
      donor,
      beneficiaryName: beneficiaryName.trim(),
      ...(units !== undefined && units !== ""
        ? { units: Number(units) }
        : {}),
      donationDate: parsedDate,
      hospitalName: hospitalName || "",
      notes: notes || "",
      createdBy: req.user._id,
    });

    const populatedDonation = await populateBloodDonation(
      BloodDonation.findById(donation._id)
    );

    return res.status(201).json({
      message: "Blood donation created successfully",
      donation: populatedDonation,
    });
  } catch (error) {
    console.error("Create blood donation error:", error);

    return res.status(500).json({
      message: "Failed to create blood donation",
      error: error.message,
    });
  }
};

// Get Blood Donations with Search, Filters and Pagination
export const getBloodDonations = async (req, res) => {
  try {
    const {
      q = "",
      donor = "",
      bloodGroup = "",
      status = "",
      dateFrom = "",
      dateTo = "",
      page = 1,
      limit = 10,
    } = req.query;

    const currentPage = Math.max(1, parseInt(page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));

    const filter = {};

    if (donor) {
      if (!mongoose.Types.ObjectId.isValid(donor)) {
        return res.status(400).json({
          message: "Invalid donor filter",
        });
      }

      filter.donor = donor;
    }

    if (status && ["active", "archived", "cancelled"].includes(status)) {
      filter.status = status;
    }

    // Filter by donor blood group from MemberDetails
    if (bloodGroup) {
      const matchingDonors = await MemberDetails.find({
        bloodGroup,
      }).select("_id");

      const donorIds = matchingDonors.map((member) => member._id);

      if (filter.donor) {
        filter.donor = {
          $in: donorIds.filter(
            (id) => String(id) === String(filter.donor)
          ),
        };
      } else {
        filter.donor = { $in: donorIds };
      }
    }

    // Date range filter
    if (dateFrom || dateTo) {
      filter.donationDate = {};

      if (dateFrom) {
        const from = new Date(dateFrom);

        if (!Number.isNaN(from.getTime())) {
          from.setHours(0, 0, 0, 0);
          filter.donationDate.$gte = from;
        }
      }

      if (dateTo) {
        const to = new Date(dateTo);

        if (!Number.isNaN(to.getTime())) {
          to.setHours(23, 59, 59, 999);
          filter.donationDate.$lte = to;
        }
      }
    }

    let donations = await populateBloodDonation(
      BloodDonation.find(filter).sort({
        donationDate: -1,
        createdAt: -1,
      })
    );

    // Search donation and populated donor details
    const search = q.trim().toLowerCase();

    if (search) {
      donations = donations.filter((item) => {
        const donorName = item.donor?.user?.fullName || "";
        const donorEmail = item.donor?.user?.email || "";
        const memberId = item.donor?.memberId || "";

        return [
          item.beneficiaryName,
          item.hospitalName,
          item.notes,
          donorName,
          donorEmail,
          memberId,
        ].some((value) =>
          String(value).toLowerCase().includes(search)
        );
      });
    }

    const totalDonations = donations.length;
    const totalPages = Math.ceil(totalDonations / pageSize);
    const startIndex = (currentPage - 1) * pageSize;

    donations = donations.slice(startIndex, startIndex + pageSize);

    return res.status(200).json({
      message: "Blood donations fetched successfully",
      donations,
      totalDonations,
      currentPage,
      totalPages,
      limit: pageSize,
    });
  } catch (error) {
    console.error("Get blood donations error:", error);

    return res.status(500).json({
      message: "Failed to fetch blood donations",
      error: error.message,
    });
  }
};

// Get Blood Donation By ID
export const getBloodDonationById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid blood donation ID",
      });
    }

    const donation = await populateBloodDonation(
      BloodDonation.findById(req.params.id)
    );

    if (!donation) {
      return res.status(404).json({
        message: "Blood donation not found",
      });
    }

    return res.status(200).json({ donation });
  } catch (error) {
    console.error("Get blood donation error:", error);

    return res.status(500).json({
      message: "Failed to fetch blood donation",
      error: error.message,
    });
  }
};

// Update Blood Donation
export const updateBloodDonation = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid blood donation ID",
      });
    }

    const donation = await BloodDonation.findById(req.params.id);

    if (!donation) {
      return res.status(404).json({
        message: "Blood donation not found",
      });
    }

    const {
      donor,
      beneficiaryName,
      units,
      donationDate,
      hospitalName,
      notes,
    } = req.body;

    if (donor !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(donor)) {
        return res.status(400).json({
          message: "Invalid donor",
        });
      }

      const donorExists = await MemberDetails.findById(donor);

      if (!donorExists) {
        return res.status(400).json({
          message: "Selected donor not found",
        });
      }

      donation.donor = donor;
    }

    if (beneficiaryName !== undefined) {
      if (!beneficiaryName.trim()) {
        return res.status(400).json({
          message: "Beneficiary name cannot be empty",
        });
      }

      donation.beneficiaryName = beneficiaryName.trim();
    }

    // Units are optional
    if (units !== undefined) {
      if (units === "") {
        donation.units = undefined;
      } else {
        if (!Number.isFinite(Number(units)) || Number(units) < 1) {
          return res.status(400).json({
            message: "Units must be a valid number greater than or equal to 1",
          });
        }

        donation.units = Number(units);
      }
    }

    if (donationDate !== undefined) {
      const parsedDate = new Date(donationDate);

      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          message: "Invalid donation date",
        });
      }

      donation.donationDate = parsedDate;
    }

    if (hospitalName !== undefined) {
      donation.hospitalName = hospitalName;
    }

    if (notes !== undefined) {
      donation.notes = notes;
    }

    await donation.save();

    const updatedDonation = await populateBloodDonation(
      BloodDonation.findById(donation._id)
    );

    return res.status(200).json({
      message: "Blood donation updated successfully",
      donation: updatedDonation,
    });
  } catch (error) {
    console.error("Update blood donation error:", error);

    return res.status(500).json({
      message: "Failed to update blood donation",
      error: error.message,
    });
  }
};

// Delete Blood Donation
export const deleteBloodDonation = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid blood donation ID",
      });
    }

    const donation = await BloodDonation.findByIdAndDelete(req.params.id);

    if (!donation) {
      return res.status(404).json({
        message: "Blood donation not found",
      });
    }

    return res.status(200).json({
      message: "Blood donation deleted successfully",
    });
  } catch (error) {
    console.error("Delete blood donation error:", error);

    return res.status(500).json({
      message: "Failed to delete blood donation",
      error: error.message,
    });
  }
};

// Archive Blood Donation
export const archiveBloodDonation = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid blood donation ID",
      });
    }

    const donation = await BloodDonation.findByIdAndUpdate(
      req.params.id,
      { status: "archived" },
      { new: true, runValidators: true }
    );

    if (!donation) {
      return res.status(404).json({
        message: "Blood donation not found",
      });
    }

    return res.status(200).json({
      message: "Blood donation archived successfully",
      donation,
    });
  } catch (error) {
    console.error("Archive blood donation error:", error);

    return res.status(500).json({
      message: "Failed to archive blood donation",
      error: error.message,
    });
  }
};

// Activate Blood Donation
export const activateBloodDonation = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid blood donation ID",
      });
    }

    const donation = await BloodDonation.findByIdAndUpdate(
      req.params.id,
      { status: "active" },
      { new: true, runValidators: true }
    );

    if (!donation) {
      return res.status(404).json({
        message: "Blood donation not found",
      });
    }

    return res.status(200).json({
      message: "Blood donation activated successfully",
      donation,
    });
  } catch (error) {
    console.error("Activate blood donation error:", error);

    return res.status(500).json({
      message: "Failed to activate blood donation",
      error: error.message,
    });
  }
};
