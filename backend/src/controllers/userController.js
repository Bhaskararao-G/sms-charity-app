
import User from '../models/User.js';
import MemberDetails from '../models/MemberDetails.js';
import { recordDashboardActivity } from '../utils/dashboardActivity.js';

async function recordMemberStatus(user, action, actor) {
  try {
    const member = await MemberDetails.findOne({ user: user._id }).select('memberId');
    if (member) {
      await recordDashboardActivity({
        type: `member.${action}`, recordId: member._id, code: member.memberId, name: user.fullName, actor
      });
    }
  } catch (error) {
    console.error('Failed to prepare member activity:', error.message);
  }
}

// 1. Get All Users
export const getUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select('-password -resetPasswordToken -resetPasswordExpires')
      .populate({
        path: 'memberDetails',
        populate: {
          path: 'createdBy',
          select: 'fullName email'
        }
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: 'Users fetched successfully',
      totalUsers: users.length,
      users
    });

  } catch (error) {
    console.error('Get users error:', error);

    return res.status(500).json({
      message: 'Failed to fetch users',
      error: error.message
    });
  }
};


// 2. Get User By ID
export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password -resetPasswordToken -resetPasswordExpires')
      .populate({
        path: 'memberDetails',
        populate: {
          path: 'createdBy',
          select: 'fullName email'
        }
      });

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
      message: 'Failed to fetch user',
      error: error.message
    });
  }
};


// 3. Update User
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
            : req.body[field].trim();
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
      message: 'Failed to update user',
      error: error.message
    });
  }
};


// 4. Archive User
export const archiveUser = async (req, res) => {
  try {
    const changed = await User.findOneAndUpdate(
      { _id: req.params.id, status: { $ne: 'archived' } },
      { status: 'archived' },
      {
        returnDocument: 'after',
        runValidators: true
      }
    ).select('-password -resetPasswordToken -resetPasswordExpires');
    const user = changed ?? await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    if (changed) await recordMemberStatus(user, 'archived', req.user._id);
    return res.status(200).json({
      message: 'User archived successfully',
      user
    });

  } catch (error) {
    console.error('Archive user error:', error);

    return res.status(500).json({
      message: 'Failed to archive user',
      error: error.message
    });
  }
};


// 5. Activate User
export const activateUser = async (req, res) => {
  try {
    const changed = await User.findOneAndUpdate(
      { _id: req.params.id, status: { $ne: 'active' } },
      { status: 'active' },
      {
        returnDocument: 'after',
        runValidators: true
      }
    ).select('-password -resetPasswordToken -resetPasswordExpires');
    const user = changed ?? await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    if (changed) await recordMemberStatus(user, 'restored', req.user._id);
    return res.status(200).json({
      message: 'User activated successfully',
      user
    });

  } catch (error) {
    console.error('Activate user error:', error);

    return res.status(500).json({
      message: 'Failed to activate user',
      error: error.message
    });
  }
};


// 6. Promote Member to Admin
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
      message: 'Failed to make user admin',
      error: error.message
    });
  }
};
