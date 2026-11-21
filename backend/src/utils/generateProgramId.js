
import Counter from '../models/Counter.js';

export const generateProgramId = async (session) => {
  const counter = await Counter.findOneAndUpdate(
    { name: 'PROGRAM' },
    { $inc: { sequence: 1 } },
    {
      returnDocument: 'after',
      upsert: true,
      setDefaultsOnInsert: true,
      session
    }
  );

  return `SMSPRO${String(counter.sequence).padStart(3, '0')}`;
};
