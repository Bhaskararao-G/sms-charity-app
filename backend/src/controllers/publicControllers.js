
import Program from "../models/Program.js";
import User from "../models/User.js";
import ProgramDocument from "../models/ProgramDocument.js";

// GET PUBLIC IMPACT
export const getPublicImpact = async (req, res) => {
  try {
    // Count completed programs
    const programs = await Program.countDocuments({
      
    });
    console.log(programs);
    
    // Count active registered members
    const members = await User.countDocuments({
     
    });
    console.log(members);
    
    // Send response
    return res.status(200).json({
      success: true,
      message: "Public impact fetched successfully",
      data: {
        programs,
        members,
      },
    });

  } catch (error) {
    console.error("Public Impact Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch public impact",
      error: error.message,
    });
  }
};






// GET PUBLIC PROGRAMS
export const getPublicPrograms = async (req, res) => {
  try {
    const programs = await ProgramDocument.find({title: { $exists: true, $ne: "" },
  image: { $exists: true, $ne: "" },
}) .select("title image").sort({ createdAt: -1 });
      
   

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

// GET PUBLIC GALLERY
// export const getPublicGallery = async (req, res) => {
//   try {
//     const gallery = await ProgramDocument.find({image:image
    
//     }).sort({ createdAt: -1 });

//     console.log(gallery);
    

//     return res.status(200).json({
//       success: true,
//       count: gallery.length,
//       data: gallery,
//     });
//   } catch (error) {
//     return res.status(500).json({
//       success: false,
//       message: error.message,
//     });
//   }
// };



export const getPublicGallery = async (req, res) => {
  try {
    const gallery = await ProgramDocument.find({})
      .sort({ createdAt: -1 });

    // Extract only image fields
    const images = gallery
      .map((item) => item.image)
      .filter((url) => url);

    return res.status(200).json({
      success: true,
      count: images.length,
      data: images,
    });

  } catch (error) {
    console.error("Gallery Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};



