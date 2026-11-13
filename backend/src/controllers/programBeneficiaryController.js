import ProgramBeneficiary from '../models/ProgramBeneficiary.js';
import Program from '../models/Program.js';
import generateBeneficiaryId from '../utils/generateBeneficiaryId.js';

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
      assistanceDetails
    } = req.body;

    if (!programId || !fullName) {
      return res.status(400).json({
        message: 'Program ID and beneficiary name are required'
      });
    }

    const program = await Program.findOne({ programId });

    if (!program || program.status === 'archived') {
      return res.status(404).json({
        message: 'Program not found or archived'
      });
    }

    const beneficiaryId = await generateBeneficiaryId();

    const beneficiary = await ProgramBeneficiary.create({
      program: program._id,
      beneficiaryId,
      fullName,
      age,
      gender,
      phone,
      email,
      address,
      education,
      occupation,
      assistanceDetails,
      addedBy: req.user._id
    });

    const populatedBeneficiary = await ProgramBeneficiary.findById(
      beneficiary._id
    )
      .populate('program', 'programId programName')
      .populate('addedBy', 'fullName email');

    return res.status(201).json({
      message: 'Program beneficiary created successfully',
      beneficiary: populatedBeneficiary
    });

  } catch (error) {
    console.error('Create beneficiary error:', error);

    return res.status(500).json({
      message: 'Failed to create beneficiary',
      error: error.message
    });
  }
};

export const getProgramBeneficiaries = async (req, res) => {
  try {
    const { programId } = req.params;

    const program = await Program.findOne({ programId });

    if (!program) {
      return res.status(404).json({
        message: 'Program not found'
      });
    }

    const beneficiaries = await ProgramBeneficiary.find({
      program: program._id
    })
      .populate('program', 'programId programName')
      .populate('addedBy', 'fullName email')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      programId: program.programId,
      programName: program.programName,
      totalBeneficiaries: beneficiaries.length,
      beneficiaries
    });

  } catch (error) {
    console.error('Get beneficiaries error:', error);

    return res.status(500).json({
      message: 'Failed to fetch program beneficiaries',
      error: error.message
    });
  }
};
export const getAllBeneficiaries = async (req, res) => {
  try {
    const { status } = req.query;

    const filter = {};

    if (status) {
      if (!['active', 'inactive', 'archived'].includes(status)) {
        return res.status(400).json({
          message: 'Invalid beneficiary status'
        });
      }

      filter.status = status;
    }

    const beneficiaries = await ProgramBeneficiary.find(filter)
      .populate('program', 'programId programName status')
      .populate('addedBy', 'fullName email role')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      totalBeneficiaries: beneficiaries.length,
      beneficiaries
    });

  } catch (error) {
    console.error('Get All Beneficiaries Error:', error);

    return res.status(500).json({
      message: 'Failed to fetch beneficiaries',
      error: error.message
    });
  }
};
export const getBeneficiaryById = async (req, res) => {
  try {
    const { beneficiaryId } = req.params;

    const beneficiary = await ProgramBeneficiary.findOne({
      beneficiaryId
    })
      .populate('program', 'programId programName')
      .populate('addedBy', 'fullName email');

    if (!beneficiary) {
      return res.status(404).json({
        message: 'Beneficiary not found'
      });
    }

    return res.status(200).json({
      message: 'Beneficiary details fetched successfully',
      beneficiary
    });

  } catch (error) {
    console.error('Get beneficiary error:', error);

    return res.status(500).json({
      message: 'Failed to fetch beneficiary details',
      error: error.message
    });
  }
};
export const updateBeneficiary = async (req, res) => {
  try {
    const { beneficiaryId } = req.params;

    const beneficiary = await ProgramBeneficiary.findOne({
      beneficiaryId
    });

    if (!beneficiary) {
      return res.status(404).json({
        message: 'Beneficiary not found'
      });
    }

    if (beneficiary.status === 'archived') {
      return res.status(400).json({
        message: 'Archived beneficiary cannot be updated. Restore first.'
      });
    }

    const allowedFields = [
      'fullName',
      'age',
      'gender',
      'phone',
      'email',
      'address',
      'education',
      'occupation',
      'assistanceDetails',
      'status'
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        beneficiary[field] = req.body[field];
      }
    });

    await beneficiary.save();

    const updatedBeneficiary = await ProgramBeneficiary.findById(
      beneficiary._id
    )
      .populate('program', 'programId programName')
      .populate('addedBy', 'fullName email');

    return res.status(200).json({
      message: 'Beneficiary updated successfully',
      beneficiary: updatedBeneficiary
    });

  } catch (error) {
    console.error('Update beneficiary error:', error);

    return res.status(500).json({
      message: 'Failed to update beneficiary',
      error: error.message
    });
  }
};
export const archiveBeneficiary = async (req, res) => {
  try {
    const { beneficiaryId } = req.params;

    const beneficiary = await ProgramBeneficiary.findOne({
      beneficiaryId
    });

    if (!beneficiary) {
      return res.status(404).json({
        message: 'Beneficiary not found'
      });
    }

    if (beneficiary.status === 'archived') {
      return res.status(400).json({
        message: 'Beneficiary is already archived'
      });
    }

    beneficiary.status = 'archived';
    await beneficiary.save();

    return res.status(200).json({
      message: 'Beneficiary archived successfully',
      beneficiary
    });

  } catch (error) {
    console.error('Archive beneficiary error:', error);

    return res.status(500).json({
      message: 'Failed to archive beneficiary',
      error: error.message
    });
  }
};
export const restoreBeneficiary = async (req, res) => {
  try {
    const { beneficiaryId } = req.params;

    const beneficiary = await ProgramBeneficiary.findOne({
      beneficiaryId
    });

    if (!beneficiary) {
      return res.status(404).json({
        message: 'Beneficiary not found'
      });
    }

    if (beneficiary.status !== 'archived') {
      return res.status(400).json({
        message: 'Beneficiary is not archived'
      });
    }

    beneficiary.status = 'active';
    await beneficiary.save();

    const restoredBeneficiary = await ProgramBeneficiary.findById(
      beneficiary._id
    )
      .populate('program', 'programId programName')
      .populate('addedBy', 'fullName email');

    return res.status(200).json({
      message: 'Beneficiary restored successfully',
      beneficiary: restoredBeneficiary
    });

  } catch (error) {
    console.error('Restore beneficiary error:', error);

    return res.status(500).json({
      message: 'Failed to restore beneficiary',
      error: error.message
    });
  }
};
export const activateBeneficiary = async (req, res) => {
  try {
    const { beneficiaryId } = req.params;

    const beneficiary = await ProgramBeneficiary.findOne({
      beneficiaryId
    });

    if (!beneficiary) {
      return res.status(404).json({
        message: 'Beneficiary not found'
      });
    }

    if (beneficiary.status === 'archived') {
      return res.status(400).json({
        message: 'Archived beneficiary must be restored first'
      });
    }

    if (beneficiary.status === 'active') {
      return res.status(400).json({
        message: 'Beneficiary is already active'
      });
    }

    beneficiary.status = 'active';
    await beneficiary.save();

    return res.status(200).json({
      message: 'Beneficiary activated successfully',
      beneficiary
    });

  } catch (error) {
    console.error('Activate Beneficiary Error:', error);

    return res.status(500).json({
      message: 'Failed to activate beneficiary',
      error: error.message
    });
  }
};
export const deactivateBeneficiary = async (req, res) => {
  try {
    const { beneficiaryId } = req.params;

    const beneficiary = await ProgramBeneficiary.findOne({
      beneficiaryId
    });

    if (!beneficiary) {
      return res.status(404).json({
        message: 'Beneficiary not found'
      });
    }

    if (beneficiary.status === 'archived') {
      return res.status(400).json({
        message: 'Archived beneficiary cannot be deactivated'
      });
    }

    if (beneficiary.status === 'inactive') {
      return res.status(400).json({
        message: 'Beneficiary is already inactive'
      });
    }

    beneficiary.status = 'inactive';
    await beneficiary.save();

    return res.status(200).json({
      message: 'Beneficiary deactivated successfully',
      beneficiary
    });

  } catch (error) {
    console.error('Deactivate Beneficiary Error:', error);

    return res.status(500).json({
      message: 'Failed to deactivate beneficiary',
      error: error.message
    });
  }
};