
const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema(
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

    interviewType: {
      type: String,
      enum: [
        'Online',
        'In-person',
        'Phone',
        'Technical',
        'HR',
        'Other',
      ],
      required: true,
    },

    scheduledAt: {
      type: Date,
      required: true,
    },

    duration: {
      type: Number,
      default: 30,
    },

    location: {
      type: String,
      trim: true,
      default: '',
    },

    meetingLink: {
      type: String,
      trim: true,
      default: '',
    },

    interviewer: {
      type: String,
      trim: true,
      default: '',
    },

    notes: {
      type: String,
      trim: true,
      default: '',
    },

    status: {
      type: String,
      enum: ['Scheduled', 'Completed', 'Cancelled', 'Rescheduled'],
      default: 'Scheduled',
    },
  },
  {
    timestamps: true,
  }
);

interviewSchema.index({ user: 1, scheduledAt: 1 });
interviewSchema.index({ job: 1 });

module.exports = mongoose.model('Interview', interviewSchema);
