import Program from "../models/Program.js";
import User from "../models/User.js";
import ProgramDocument from "../models/ProgramDocument.js";

// GET PUBLIC IMPACT
export const getPublicImpact = async (req, res) => {
  try {
    // Count completed programs
    const programs = await Program.countDocuments({});

    // Count active registered members
    const members = await User.countDocuments({ isActive: true });

    // Send response
    return res.status(200).json({
      success: true,
      message: "Public impact info fetched successfully",
      data: {
        programs,
        members,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch public impact info",
      error: error.message,
    });
  }
};

// GET PUBLIC PROGRAMS
export const getPublicPrograms = async (req, res) => {
  try {
    const programs = await ProgramDocument.find({
      title: { $exists: true, $ne: "" },
      fileUrl: { $exists: true, $ne: "" },
    })
      .select("title description fileUrl createdAt")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: programs.length,
      data: programs,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getPublicGallery = async (req, res) => {
  try {
    const result = await ProgramDocument.find({
      fileUrl: { $exists: true, $ne: "" },
    }).select("fileUrl").sort({ createdAt: -1 });

    const gallery = result.map((item) => {
      return item.fileUrl;
    });

    return res.status(200).json({
      success: true,
      count: gallery.length,
      data: gallery,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
