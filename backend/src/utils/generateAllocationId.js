import Counter from '../models/Counter.js';

const generateAllocationId = async (session) => {
  const counter = await Counter.findOneAndUpdate(
    { name: 'ALLOCATION' },
    { $inc: { sequence: 1 } },
    {
      returnDocument: 'after',
      upsert: true,
      setDefaultsOnInsert: true,
      session
    }
  );

  return `SMSALC${String(counter.sequence).padStart(3, '0')}`;
};

export default generateAllocationId;
