import Counter from '../models/Counter.js';

export const generateReceiptNumber = async (session) => {
  const counter = await Counter.findOneAndUpdate(
    { name: 'DONATION_RECEIPT' },
    { $inc: { sequence: 1 } },
    {
      returnDocument: 'after',
      upsert: true,
      setDefaultsOnInsert: true,
      session
    }
  );

  const receiptNumber = `SMSREC${String(
    counter.sequence
  ).padStart(3, '0')}`;

  return receiptNumber;
};
