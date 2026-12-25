
const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },

    activityType: {
      type: String,
      enum: [
  'Job Created',
  'Job Updated',
  'Job Deleted',
  'Status Changed',
  'Interview Scheduled',
  'Interview Updated',
  'Interview Deleted',
  'Follow-up Created',
  'Follow-up Updated',
  'Follow-up Completed',
  'Follow-up Deleted',
],
      required: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

activitySchema.index({ user: 1, job: 1, createdAt: -1 });

module.exports = mongoose.model('Activity', activitySchema);
