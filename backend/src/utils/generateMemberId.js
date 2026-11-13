
import Counter from '../models/Counter.js';

export const generateMemberId = async () => {
  const year = new Date().getFullYear().toString().slice(-2);

  const counter = await Counter.findOneAndUpdate(
    { name: `SMS${year}` },
    { $inc: { sequence: 1 } },
    {
      returnDocument: 'after',
      upsert: true,
      setDefaultsOnInsert: true
    }
  );

  const memberId = `SMS${year}${String(counter.sequence).padStart(3, '0')}`;

  return memberId;
};
