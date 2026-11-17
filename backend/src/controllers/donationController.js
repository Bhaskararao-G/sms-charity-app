import mongoose from 'mongoose';
import Donation from '../models/Donation.js';
import DonationReceipt from '../models/DonationReceipt.js';
import User from '../models/User.js';
import MemberDetails from '../models/MemberDetails.js';
import Organization from '../models/Organization.js';
import { generateReceiptNumber } from '../utils/generateReceiptNumber.js';
import PDFDocument from 'pdfkit';

// Create Donation
export const createDonation = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    let result;

    await session.withTransaction(async () => {
      const {
        donorType,
       user,
        organization,
        amount,
        paymentMethod,
        donationDate
      } = req.body;
      

      if (!['individual', 'organization'].includes(donorType)) {
        throw Object.assign(new Error('Invalid donor type'), {
          statusCode: 400
        });
      }

      if (
        amount === undefined ||
        amount === null ||
        amount === '' ||
        !Number.isFinite(Number(amount)) ||
        Number(amount) <= 0
      ) {
        throw Object.assign(
          new Error('Please enter a valid donation amount'),
          { statusCode: 400 }
        );
      }

      const validPaymentMethods = [
        'cash',
        'upi',
        'bank_transfer',
        'cheque'
      ];

      if (!validPaymentMethods.includes(paymentMethod)) {
        throw Object.assign(new Error('Invalid payment method'), {
          statusCode: 400
        });
      }

      let donorData = {};
      // Individual donor: user is User collection _id
if (donorType === 'individual') {
  if (!mongoose.Types.ObjectId.isValid(user || '')) {
    throw Object.assign(
      new Error('Please select a valid individual user'),
      { statusCode: 400 }
    );
  }

  const existingUser = await User.findById(user).session(session);

  if (!existingUser) {
    throw Object.assign(
      new Error('User not found'),
      { statusCode: 404 }
    );
  }

  if (existingUser.role !== 'member' || existingUser.status !== 'active') {
    throw Object.assign(
      new Error('Please select an active member account'),
      { statusCode: 400 }
    );
  }

  donorData.user = existingUser._id;
}


      // Organization donor
      if (donorType === 'organization') {
        if (!mongoose.Types.ObjectId.isValid(organization || '')) {
          throw Object.assign(
            new Error('Please select a valid organization'),
            { statusCode: 400 }
          );
        }

        const existingOrganization = await Organization.findById(
          organization
        ).session(session);

        if (!existingOrganization) {
          throw Object.assign(
            new Error('Organization not found'),
            { statusCode: 404 }
          );
        }

        donorData.organization = existingOrganization._id;
      }

      const parsedDate = donationDate
        ? new Date(donationDate)
        : new Date();

      if (Number.isNaN(parsedDate.getTime())) {
        throw Object.assign(new Error('Invalid donation date'), {
          statusCode: 400
        });
      }

      const [donation] = await Donation.create(
        [{
          donorType,
          ...donorData,
          amount: Number(amount),
          paymentMethod,
          purpose: 'General',
          donationDate: parsedDate
        }],
        { session }
      );

      const receiptNumber = await generateReceiptNumber(session);

      const [receipt] = await DonationReceipt.create(
        [{
          receiptNumber,
          donation: donation._id
        }],
        { session }
      );

      result = { donation, receipt };
    });

    return res.status(201).json({
      message: 'Donation created successfully',
      ...result
    });

  } catch (error) {
    return res.status(error.statusCode || 500).json({
      message: error.statusCode
        ? error.message
        : 'Failed to create donation',
      error: error.statusCode ? undefined : error.message
    });

  } finally {
    await session.endSession();
  }
};


// Update Donation
export const updateDonation = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: 'Invalid donation ID'
      });
    }

    const {
      amount,
      paymentMethod,
      donationDate
    } = req.body;

    const donation = await Donation.findById(id);

    if (!donation) {
      return res.status(404).json({
        message: 'Donation not found'
      });
    }

    if (amount !== undefined) {
      if (
        !Number.isFinite(Number(amount)) ||
        Number(amount) <= 0
      ) {
        return res.status(400).json({
          message: 'Please enter a valid donation amount'
        });
      }

      donation.amount = Number(amount);
    }

    if (paymentMethod !== undefined) {
      const validPaymentMethods = [
        'cash',
        'upi',
        'bank_transfer',
        'cheque'
      ];

      if (!validPaymentMethods.includes(paymentMethod)) {
        return res.status(400).json({
          message: 'Invalid payment method'
        });
      }

      donation.paymentMethod = paymentMethod;
    }

    if (donationDate !== undefined) {
      const parsedDate = new Date(donationDate);

      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          message: 'Invalid donation date'
        });
      }

      donation.donationDate = parsedDate;
    }

    const receipt = await DonationReceipt.findOne({
      donation: donation._id
    });

    if (!receipt) {
      return res.status(404).json({
        message: 'Receipt not found for this donation'
      });
    }

    await donation.save();

    return res.status(200).json({
      message: 'Donation updated successfully',
      donation,
      receipt
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Failed to update donation',
      error: error.message
    });
  }
};


// Get All Donations
export const getDonations = async (req, res) => {
  try {
    const donations = await Donation.find()
      .populate('user', 'fullName email role status')
      .populate('organization', 'name')
      .sort({ createdAt: -1 });

    const donationIds = donations.map(
      donation => donation._id
    );

    const receipts = await DonationReceipt.find({
      donation: { $in: donationIds }
    });

    const receiptMap = new Map(
      receipts.map(receipt => [
        receipt.donation.toString(),
        receipt.receiptNumber
      ])
    );

    const donationList = donations.map(donation => ({
      ...donation.toObject(),
      receiptNumber:
        receiptMap.get(donation._id.toString()) || null
    }));

    return res.status(200).json({
      totalDonations: donationList.length,
      donations: donationList
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Failed to fetch donations',
      error: error.message
    });
  }
};
// Get Single Donation
export const getDonationById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: 'Invalid donation ID'
      });
    }

    const donation = await Donation.findById(id)
      .populate('user', 'fullName email role status')
      .populate('organization', 'name');

    if (!donation) {
      return res.status(404).json({
        message: 'Donation not found'
      });
    }

    const receipt = await DonationReceipt.findOne({
      donation: donation._id
    });

    return res.status(200).json({
      message: 'Donation fetched successfully',
      donation: {
        ...donation.toObject(),
        receiptNumber: receipt?.receiptNumber || null
      }
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Failed to fetch donation',
      error: error.message
    });
  }
};


// Get Donation Receipt
export const getDonationReceipt = async (req, res) => {
  try {
    const { receiptNumber } = req.params;

    const receipt = await DonationReceipt.findOne({
      receiptNumber
    }).populate({
      path: 'donation',
      populate: [
        {
  path: 'user',
  select: 'fullName email role status'
},
        {
          path: 'organization',
          select: 'name'
        }
      ]
    });

    if (!receipt) {
      return res.status(404).json({
        message: 'Receipt not found'
      });
    }

    return res.status(200).json({
      message: 'Receipt fetched successfully',
      receipt
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Failed to fetch receipt',
      error: error.message
    });
  }
};


// Download Donation Receipt PDF
export const downloadDonationReceipt = async (req, res) => {
  try {
    const { receiptNumber } = req.params;

    const receipt = await DonationReceipt.findOne({
      receiptNumber
    }).populate({
      path: 'donation',
      populate: [
        {
  path: 'user',
  select: 'fullName email role status'
},
        {
          path: 'organization',
          select: 'name'
        }
      ]
    });

    if (!receipt || !receipt.donation) {
      return res.status(404).json({
        message: 'Receipt or associated donation not found'
      });
    }

    const donation = receipt.donation;
    const memberUser = donation.user;

const memberDetails = memberUser
  ? await MemberDetails.findOne({ user: memberUser._id })
  : null;

    const donorName =
      donation.donorType === 'individual'
        ? memberUser?.fullName
        : donation.organization?.name;

    const doc = new PDFDocument({ margin: 50 });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=${receiptNumber}.pdf`
    );

    doc.pipe(res);

    doc
      .fontSize(22)
      .text('SMS CHARITY', { align: 'center' });

    doc.moveDown();

    doc
      .fontSize(18)
      .text('DONATION RECEIPT', { align: 'center' });

    doc.moveDown(2);

    doc.fontSize(12);

    doc.text(`Receipt Number: ${receipt.receiptNumber}`);
    doc.text(`Receipt Date: ${receipt.receiptDate.toDateString()}`);

    doc.moveDown();

    doc.text(`Donor Type: ${donation.donorType}`);
    doc.text(`Donor Name: ${donorName || 'N/A'}`);

    if (donation.donorType === 'individual' && memberDetails) {
      doc.text(`Member ID: ${memberDetails.memberId || 'N/A'}`);
      doc.text(`Email: ${memberUser?.email || 'N/A'}`);
      doc.text(`Phone: ${memberDetails.phoneNumber || 'N/A'}`);
    }

    doc.text(`Amount: Rs. ${donation.amount}`);
    doc.text(`Payment Method: ${donation.paymentMethod}`);
    doc.text(`Purpose: ${donation.purpose}`);
    doc.text(`Donation Date: ${donation.donationDate.toDateString()}`);

    doc.moveDown(3);

    doc
      .fontSize(12)
      .text('Thank you for your generous contribution!', {
        align: 'center'
      });

    doc.end();

  } catch (error) {
    return res.status(500).json({
      message: 'Failed to download receipt',
      error: error.message
    });
  }
};
// Archive Donation
export const archiveDonation = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: 'Invalid donation ID'
      });
    }

    const donation = await Donation.findById(id);

    if (!donation) {
      return res.status(404).json({
        message: 'Donation not found'
      });
    }

    if (donation.status === 'archived') {
      return res.status(400).json({
        message: 'Donation is already archived'
      });
    }

    donation.status = 'archived';
    await donation.save();

    return res.status(200).json({
      message: 'Donation archived successfully',
      donation
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Failed to archive donation',
      error: error.message
    });
  }
};
// Activate Archived Donation
export const activateDonation = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: 'Invalid donation ID'
      });
    }

    const donation = await Donation.findById(id);

    if (!donation) {
      return res.status(404).json({
        message: 'Donation not found'
      });
    }

    if (donation.status === 'active') {
      return res.status(400).json({
        message: 'Donation is already active'
      });
    }

    donation.status = 'active';
    await donation.save();

    return res.status(200).json({
      message: 'Donation activated successfully',
      donation
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Failed to activate donation',
      error: error.message
    });
  }
};