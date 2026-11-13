
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import MemberDetails from '../models/MemberDetails.js';
import { generateMemberId } from '../utils/generateMemberId.js';


// 1. Admin Creates Member
export const createMember = async (req, res) => {
  try {
    const {
      fullName,
      email,
      phoneNumber,
      bloodGroup,
      education,
      address,
      occupation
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

    // Create User document
    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: 'member',
      status: 'active'
    });

    try {
      // Create separate MemberDetails document
      const memberDetails = await MemberDetails.create({
        user: user._id,
        memberId,
        phoneNumber,
        bloodGroup,
        education,
        address: address || {},
        occupation,
        createdBy: req.user._id
      });

      return res.status(201).json({
        message: 'Member created successfully',
        user: {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          role: user.role,
          status: user.status
        },
        memberDetails,
        defaultPassword: '12345678'
      });

    } catch (error) {
      // Delete User if MemberDetails creation fails
      await User.findByIdAndDelete(user._id);
      throw error;
    }

  } catch (error) {
    console.error('Create member error:', error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: 'Email or Member ID already exists'
      });
    }

    return res.status(500).json({
      message: 'Failed to create member',
      error: error.message
    });
  }
};


// 2. Get All Members
export const getAllMemberDetails = async (req, res) => {
  try {
    const members = await MemberDetails.find()
      .populate('user', 'fullName email role status')
      .populate('createdBy', 'fullName email')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: 'Members fetched successfully',
      totalMembers: members.length,
      members
    });

  } catch (error) {
    console.error('Get members error:', error);

    return res.status(500).json({
      message: 'Failed to fetch members',
      error: error.message
    });
  }
};


// 3. Get Member By ID
export const getMemberDetailsById = async (req, res) => {
  try {
    const member = await MemberDetails.findById(req.params.id)
      .populate('user', 'fullName email role status')
      .populate('createdBy', 'fullName email');

    if (!member) {
      return res.status(404).json({
        message: 'Member not found'
      });
    }

    return res.status(200).json({
      message: 'Member details fetched successfully',
      member
    });

  } catch (error) {
    console.error('Get member error:', error);

    return res.status(500).json({
      message: 'Failed to fetch member details',
      error: error.message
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
      occupation
    } = req.body;

    const member = await MemberDetails.findById(id);

    if (!member) {
      return res.status(404).json({
        message: 'Member not found'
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
        _id: { $ne: member.user }
      });

      if (existingUser) {
        return res.status(409).json({
          message: 'Email already registered'
        });
      }

      userUpdates.email = normalizedEmail;
    }

    if (Object.keys(userUpdates).length > 0) {
      await User.findByIdAndUpdate(
        member.user,
        { $set: userUpdates },
        {
          returnDocument: 'after',
          runValidators: true
        }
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
      if (typeof address !== 'object' || address === null || Array.isArray(address)) {
        return res.status(400).json({
          message: 'Address must be an object'
        });
      }

      const allowedAddressFields = [
        'village',
        'city',
        'district',
        'state',
        'pincode'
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
          returnDocument: 'after',
          runValidators: true
        }
      );
    }

    // Fetch updated member details
    const updatedMember = await MemberDetails.findById(id)
      .populate('user', 'fullName email role status')
      .populate('createdBy', 'fullName email');

    return res.status(200).json({
      message: 'Member details updated successfully',
      member: updatedMember
    });

  } catch (error) {
    console.error('Update member error:', error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: 'Email already registered'
      });
    }

    return res.status(500).json({
      message: 'Failed to update member details',
      error: error.message
    });
  }
};
