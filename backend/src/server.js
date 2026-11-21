import { app } from './app.js';
import { connectDB } from './config/db.js';
import { backfillVerifiedProgramBudgets } from './utils/backfillVerifiedProgramBudgets.js';
import { backfillClosedProgramDates } from './utils/programClosureDate.js';
await connectDB();
await backfillVerifiedProgramBudgets();
await backfillClosedProgramDates();
const port = Number(process.env.PORT || 5000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535');
}

const server = app.listen(port, () => console.log(`Charity API running at http://localhost:${port}`));
server.on('error', (error) => {
  console.error('Could not start API:', error.message);
  process.exitCode = 1;
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 10000).unref();
  });
}
