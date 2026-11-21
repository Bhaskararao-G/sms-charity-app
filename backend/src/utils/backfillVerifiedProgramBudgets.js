import Program from '../models/Program.js';
import ProgramBeneficiary from '../models/ProgramBeneficiary.js';

export async function backfillVerifiedProgramBudgets() {
  const needsBackfill = {
    workflowState: 'verified',
    budget: 0,
    verificationBudgetApplied: { $exists: false },
  };
  const verifiedPrograms = await Program.find(needsBackfill).select('_id').lean();
  if (!verifiedPrograms.length) return;

  const approvals = await ProgramBeneficiary.aggregate([
    {
      $match: {
        program: { $in: verifiedPrograms.map(({ _id }) => _id) },
        status: 'active',
        'verification.outcome': 'approved',
      },
    },
    { $group: { _id: '$program', amount: { $sum: '$verification.approvedAmount' } } },
    { $match: { amount: { $gt: 0 } } },
  ]);
  if (!approvals.length) return;

  await Program.bulkWrite(approvals.map(({ _id, amount }) => ({
    updateOne: {
      filter: { _id, ...needsBackfill },
      update: {
        $set: { budget: Number(amount.toFixed(2)), verificationBudgetApplied: true },
        $inc: { workflowRevision: 1, __v: 1 },
      },
    },
  })));
}
