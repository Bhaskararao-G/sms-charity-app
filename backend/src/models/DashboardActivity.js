import mongoose from 'mongoose';

const dashboardActivitySchema = new mongoose.Schema({
  type: { type: String, required: true },
  recordId: { type: String, required: true },
  name: { type: String, required: true },
  code: String,
  amount: Number,
  actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  occurredAt: { type: Date, required: true, default: Date.now },
});

dashboardActivitySchema.index({ occurredAt: -1, _id: -1 });

dashboardActivitySchema.index(
  { occurredAt: 1 },
  { expireAfterSeconds: 604800 }
);
export default mongoose.model('DashboardActivity', dashboardActivitySchema);
