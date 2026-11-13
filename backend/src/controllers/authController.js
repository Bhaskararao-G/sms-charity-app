
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import MemberDetails from '../models/MemberDetails.js';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import { sendEmail } from '../config/email.js';
import { generateMemberId } from '../utils/generateMemberId.js';


export const registerUser = async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({
        message: 'Please provide full name, email and password'
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters long'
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

    const hashedPassword = await bcrypt.hash(password, 10);

    // Create Admin User
    const newUser = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: 'admin',
      status: 'active'
    });

    try {
      // Generate Member ID
      const memberId = await generateMemberId();

      // Create separate MemberDetails record
      const memberDetails = await MemberDetails.create({
        user: newUser._id,
        memberId,
        createdBy: newUser._id
      });

      return res.status(201).json({
        message: 'Admin registration successful',
        user: {
          id: newUser._id,
          fullName: newUser.fullName,
          email: newUser.email,
          role: newUser.role,
          status: newUser.status
        },
        memberDetails: {
          id: memberDetails._id,
          memberId: memberDetails.memberId
        }
      });

    } catch (memberError) {
      // Rollback User if MemberDetails creation fails
      await User.findByIdAndDelete(newUser._id);
      throw memberError;
    }

  } catch (error) {
    console.error('Registration error:', error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: 'Duplicate email or member ID'
      });
    }

    return res.status(500).json({
      message: 'Registration failed',
      error: error.message
    });
  }
};


// 2. Login User
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Please provide email and password'
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim()
    }).select('+password');

    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password'
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        message: 'Invalid email or password'
      });
    }

    if (user.status === 'archived') {
      return res.status(403).json({
        message: 'Your account is archived. Please contact Admin.'
      });
    }

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
    );
    const memberDetails = await MemberDetails.findOne({
  user: user._id
});

    return res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        memberId: memberDetails?.memberId || null,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        status: user.status
      }
    });

  } catch (error) {
    console.error('Login error:', error);

    return res.status(500).json({
      message: 'Login failed'
    });
  }
};


// 3. Forgot Password
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: 'Please provide your email'
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim()
    });

    if (!user) {
      return res.status(200).json({
        message: 'Email is not registered. Please check and try again'
      });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');

    const hashedToken = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

    await user.save();

    const resetUrl =
      `${process.env.FRONTEND_URL}/resetpassword/${resetToken}`;

    await sendEmail({
      to: user.email,
      subject: 'SMS Charity - Password Reset',
      html: `
        <h2>Password Reset Request</h2>
        <p>Hello ${user.fullName},</p>
        <p>Click the link below to reset your password:</p>
        <a href="${resetUrl}">Reset Password</a>
        <p>This link expires in 15 minutes.</p>
        <p>If you did not request this, please ignore this email.</p>
      `
    });

    return res.status(200).json({
      message: 'Reset link will be sent to your email'
    });

  } catch (error) {
    console.error('Forgot password error:', error);

    return res.status(500).json({
      message: 'Unable to process password reset request'
    });
  }
};


// 4. Reset Password
export const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({
        message: 'Please provide token and new password'
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters long'
      });
    }

    const hashedToken = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({
        message: 'Invalid or expired token'
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);

    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;

    await user.save();

    return res.status(200).json({
      message: 'Password reset successful. Please login with your new password.'
    });

  } catch (error) {
    console.error('Reset password error:', error);

    return res.status(500).json({
      message: 'Password reset failed'
    });
  }
};
