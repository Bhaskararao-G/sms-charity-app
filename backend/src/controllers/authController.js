import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Member from '../models/Member.js';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import { sendEmail } from '../config/email.js';

export const registerUser = async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    // Check required fields
    if (!fullName || !email || !password) {
      return res.status(400).json({
        message: 'Please provide fullName, email and password'
      });
    }

    // Check whether user already exists
    const existingUser = await User.findOne({
      email: email.toLowerCase().trim()
    });

    if (existingUser) {
      return res.status(409).json({
        message: 'Email already registered'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const newUser = await User.create({
      fullName,
      email,
      password: hashedPassword
    });
    // Automatically create admin's member profile
    const newMember = await Member.create({
      user: newUser._id,
      fullName: newUser.fullName,
      email: newUser.email,
      createdBy: newUser._id
    });

    return res.status(201).json({
      message: 'Admin registration successful and member profile created',
      user: {
        id: newUser._id,
        fullName: newUser.fullName,
        email: newUser.email,
         role: newUser.role
      },
      member: {
        id: newMember._id,
        fullName: newMember.fullName,
        email: newMember.email
      }
    });

  } catch (error) {
    console.error('Registration error:', error.message);

    return res.status(500).json({
      message: 'Registration failed'
    });
  }
};
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check required fields
    if (!email || !password) {
      return res.status(400).json({
        message: 'Please provide email and password'
      });
    }

    // Find user by email
    const user = await User.findOne({
      email: email.toLowerCase().trim()
    }).select('+password');

    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password'
      });
    }

    // Compare password
    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        message: 'Invalid email or password'
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
    );

    return res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email
      }
    });

  } catch (error) {
    console.error('Login error:', error.message);

    return res.status(500).json({
      message: 'Login failed'
    });
  }
};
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

    // Same response for existing and non-existing emails
    if (!user) {
      return res.status(200).json({
        message: 'please register your email'
      });
    }

    // Generate secure random token
    const resetToken = crypto.randomBytes(32).toString('hex');

    // Hash token before saving in database
    const hashedToken = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');

    user.resetPasswordToken = hashedToken;

    // Token expires in 15 minutes
    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

    await user.save();

    // Create reset link
    const resetUrl =
      `${process.env.FRONTEND_URL}/resetpassword/${resetToken}`;

    // Send email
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
      message: 'a reset link will be sent to your email'
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Unable to process password reset request'
    });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    // Check required fields
    if (!token || !newPassword) {
      return res.status(400).json({
        message: 'Please provide token and newPassword'
      });
    }

    // Validate password length
    if (newPassword.length < 8) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters long'
      });
    }

    // Hash the received token
    const hashedToken = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    // Find user with valid, non-expired reset token
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({
        message: 'Invalid or expired reset token'
      });
    }

    // Hash new password
    user.password = await bcrypt.hash(newPassword, 10);

    // Clear reset token after successful password update
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;

    await user.save();

    return res.status(200).json({
      message: 'Password reset successful. Please login with your new password.'
    });

  } catch (error) {
   
    return res.status(500).json({
      message: 'Password reset failed'
    });
  }
};
