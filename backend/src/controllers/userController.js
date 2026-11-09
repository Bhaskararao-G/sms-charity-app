
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { generateMemberId } from '../utils/generateMemberId.js';

// 1. Admin creates a new Member
export const createUser = async (req, res) => {
  try {
    const {
      fullName,
      email,
      memberDetails
    } = req.body;

    if (!fullName || !email) {
      return res.status(400).json({
        message: 'Please provide fullName and email'
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        message: 'Email already registered'
      });
    }

    const hashedPassword = await bcrypt.hash('12345678', 10);

    const memberId = await generateMemberId();

    const user = await User.create({
      memberId,
      fullName,
      email: normalizedEmail,
      password: hashedPassword,
      role: 'member',
      memberDetails: memberDetails || {},
      createdBy: req.user._id
    });

    const safeUser = await User.findById(user._id)
  .select('-password -resetPasswordToken -resetPasswordExpires');

return res.status(201).json({
  message: 'Member created successfully',
  user: safeUser
});

  } catch (error) {
    console.error('Create user error:', error);

    return res.status(500).json({
      message: 'Failed to create user'
    });
  }
};


// 2. Get all Users (Admins + Members)
export const getUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select('-password -resetPasswordToken -resetPasswordExpires')
      .populate('createdBy', 'fullName email')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: 'Users fetched successfully',
      totalUsers: users.length,
      users
    });

  } catch (error) {
    console.error('Get users error:', error);

    return res.status(500).json({
      message: 'Failed to fetch users'
    });
  }
};


// 3. Get User by ID
export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password -resetPasswordToken -resetPasswordExpires')
      .populate('createdBy', 'fullName email');

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    return res.status(200).json({
      message: 'User fetched successfully',
      user
    });

  } catch (error) {
    console.error('Get user error:', error);

    return res.status(500).json({
      message: 'Failed to fetch user'
    });
  }
};


// 4. Update User and Member Details
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;

    const updates = {};

    const allowedFields = ['fullName', 'email'];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] =
          field === 'email'
            ? req.body[field].toLowerCase().trim()
            : req.body[field];
      }
    }

    const allowedMemberFields = [
      'phoneNumber',
      'bloodGroup',
      'education',
      'address',
      'occupation'
    ];

    if (req.body.memberDetails) {
      for (const field of allowedMemberFields) {
        if (req.body.memberDetails[field] !== undefined) {
          updates[`memberDetails.${field}`] =
            req.body.memberDetails[field];
        }
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: 'Please provide valid fields to update'
      });
    }

    const user = await User.findByIdAndUpdate(
      id,
      { $set: updates },
      {
        returnDocument: 'after',
        runValidators: true
      }
    ).select('-password -resetPasswordToken -resetPasswordExpires');

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    return res.status(200).json({
      message: 'User updated successfully',
      user
    });

  } catch (error) {
    console.error('Update user error:', error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: 'Email already registered'
      });
    }

    return res.status(500).json({
      message: 'Failed to update user'
    });
  }
};


// 5. Archive User
export const archiveUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { status: 'archived' },
      { returnDocument: 'after' }
    ).select('-password -resetPasswordToken -resetPasswordExpires');

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    return res.status(200).json({
      message: 'User archived successfully',
      user
    });

  } catch (error) {
    console.error('Archive user error:', error);

    return res.status(500).json({
      message: 'Failed to archive user'
    });
  }
};


// 6. Activate User
export const activateUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { status: 'active' },
      { returnDocument: 'after' }
    ).select('-password -resetPasswordToken -resetPasswordExpires');

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    return res.status(200).json({
      message: 'User activated successfully',
      user
    });

  } catch (error) {
    console.error('Activate user error:', error);

    return res.status(500).json({
      message: 'Failed to activate user'
    });
  }
};


// 7. Make Member Admin
export const makeAdmin = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role: 'admin' },
      {
        returnDocument: 'after',
        runValidators: true
      }
    ).select('-password -resetPasswordToken -resetPasswordExpires');

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    return res.status(200).json({
      message: 'User promoted to Admin successfully',
      user
    });

  } catch (error) {
    console.error('Make admin error:', error);

    return res.status(500).json({
      message: 'Failed to make user admin'
    });
  }
};
