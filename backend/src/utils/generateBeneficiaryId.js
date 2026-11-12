import Counter from '../models/Counter.js';

const generateBeneficiaryId = async () => {
  const counter = await Counter.findOneAndUpdate(
    { name: 'BENEFICIARY' },
    { $inc: { sequence: 1 } },
    {
      returnDocument: 'after',
      upsert: true,
      setDefaultsOnInsert: true
    }
  );

  return `SMSBEN${String(counter.sequence).padStart(3, '0')}`;
};

export default generateBeneficiaryId;