import Counter from '../models/Counter.js';

const generateBeneficiaryId = async (session) => {
  const counter = await Counter.findOneAndUpdate(
    { name: 'BENEFICIARY' },
    { $inc: { sequence: 1 } },
    {
      returnDocument: 'after',
      upsert: true,
      setDefaultsOnInsert: true,
      session
    }
  );

  return `SMSBEN${String(counter.sequence).padStart(3, '0')}`;
};

export default generateBeneficiaryId;
