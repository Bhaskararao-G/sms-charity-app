import Program from '../models/Program.js';
import ProgramActivity from '../models/ProgramActivity.js';

const indiaCalendar = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function programClosureDate(closedAt) {
  const { year, month, day } = Object.fromEntries(
    indiaCalendar.formatToParts(closedAt).map(({ type, value }) => [type, value])
  );
  // Program dates store the calendar day at UTC midnight.
  return new Date(`${year}-${month}-${day}T00:00:00.000Z`);
}

export async function backfillClosedProgramDates() {
  const closures = await ProgramActivity.aggregate([
    { $match: { event: 'closed', activityDate: { $type: 'date' } } },
    { $group: { _id: '$program', closedAt: { $max: '$activityDate' } } },
  ]);
  if (!closures.length) return;

  await Program.bulkWrite(closures.map(({ _id, closedAt }) => {
    const endDate = programClosureDate(closedAt);
    return {
      updateOne: {
        filter: { _id, workflowState: 'closed', endDate: { $ne: endDate } },
        update: { $set: { endDate }, $inc: { workflowRevision: 1, __v: 1 } },
      },
    };
  }));
}
