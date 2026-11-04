import Member from '../models/Member.js';

export const createMember = async (req, res) => {
  try {
    const {
      fullName,
      email,
      phoneNumber,
      location,
      bloodGroup,
      education,
      address,
      occupation
    } = req.body;

    // Check required fields
    if (!fullName || !email || !phoneNumber) {
      return res.status(400).json({
        message: 'Please provide fullName, email and phoneNumber'
      });
    }

    // Create member
    const member = await Member.create({
      fullName,
      email,
      phoneNumber,
      location,
      bloodGroup,
      education,
      address,
      occupation,
      createdBy: req.user._id
    });

    return res.status(201).json({
      message: 'Member created successfully',
      member
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Failed to create member'
    });
  }
};

export const getMembers = async (req, res) => {
  try {
    const members = await Member.find()
      .populate('createdBy', 'fullName email')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: 'Members fetched successfully',
      totalMembers: members.length,
      members
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Failed to fetch members'
    });
  }
};

export const getMemberById = async (req, res) => {
  try {
    const { id } = req.params;

    const member = await Member.findById(id)
      .populate('createdBy', 'fullName email');

    if (!member) {
      return res.status(404).json({
        message: 'Member not found'
      });
    }

    return res.status(200).json({
      message: 'Member fetched successfully',
      member
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Failed to fetch member'
    });
  }
};

export const updateMember = async (req, res) => {
  try {
    const { id } = req.params;

    const allowedFields = [
      'fullName',
      'email',
      'phoneNumber',
      'location',
      'bloodGroup',
      'education',
      'address',
      'occupation'
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: 'Please provide at least one field to update'
      });
    }

    const member = await Member.findByIdAndUpdate(
      id,
      updates,
      {
        returnDocument: 'after',
        runValidators: true
      }
    );

    if (!member) {
      return res.status(404).json({
        message: 'Member not found'
      });
    }

    return res.status(200).json({
      message: 'Member updated successfully',
      member
    });

  } catch (error) {
     return res.status(500).json({
      message: 'Failed to update member'
    });
  }
};

export const archiveMember = async (req, res) => {
  try {
    const { id } = req.params;

    const member = await Member.findByIdAndUpdate(
      id,
      { status: 'archived' },
      {
        returnDocument: 'after',
        runValidators: true
      }
    );

    if (!member) {
      return res.status(404).json({
        message: 'Member not found'
      });
    }

    return res.status(200).json({
      message: 'Member archived successfully',
      member
    });

  } catch (error) {
     return res.status(500).json({
      message: 'Failed to archive member'
    });
  }
};


export const activateMember = async (req, res) => {
  try {
    const { id } = req.params;

    const member = await Member.findByIdAndUpdate(
      id,
      { status: 'active' },
      {
        returnDocument: 'after',
        runValidators: true
      }
    );

    if (!member) {
      return res.status(404).json({
        message: 'Member not found'
      });
    }

    return res.status(200).json({
      message: 'Member activated successfully',
      member
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Failed to activate member'
    });
  }
};
