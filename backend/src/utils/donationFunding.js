import Donation from '../models/Donation.js';
import DonationAllocation from '../models/DonationAllocation.js';

export async function lockDonationFunding(donationId, session) {
  return Donation.findByIdAndUpdate(
    donationId,
    { $inc: { __v: 1 } },
    { session, timestamps: false }
  );
}

export async function activeAllocationTotal(filter, session) {
  const [result] = await DonationAllocation.aggregate([
    { $match: { ...filter, status: 'active' } },
    { $group: { _id: null, amount: { $sum: '$allocatedAmount' } } }
  ]).session(session);
  return result?.amount ?? 0;
}
