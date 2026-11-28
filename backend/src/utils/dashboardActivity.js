import DashboardActivity from '../models/DashboardActivity.js';

export async function recordDashboardActivity(activity, session) {
  try {
    await new DashboardActivity(activity).save({ session });
  } catch (error) {
    if (session) throw error;
    // These callers have already saved the underlying change.
    console.error('Failed to record dashboard activity:', error.message);
  }
}
