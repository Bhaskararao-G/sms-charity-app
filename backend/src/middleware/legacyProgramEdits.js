import Program from '../models/Program.js';

export function legacyProgramEdits(Model, identifier = '_id', parameter = identifier) {
  return async (req, res, next) => {
    let filter;
    if (Model) {
      const record = await Model.findOne({ [identifier]: req.params[parameter] }).select('program');
      if (!record) return next();
      filter = { _id: record.program };
    } else {
      const programId = req.body?.programId;
      if (typeof programId !== 'string' || !programId) return next();
      filter = { programId };
    }
    if (await Program.exists({ ...filter, workflowState: { $exists: true } })) {
      return res.status(409).json({ message: 'Manage this record from the program workflow' });
    }
    return next();
  };
}
