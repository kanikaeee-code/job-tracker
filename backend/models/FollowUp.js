
const mongoose = require('mongoose');

const followUpSchema = new mongoose.Schema(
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

    followUpType: {
      type: String,
      enum: [
        'Application Status',
        'Recruiter Contact',
        'Interview Follow-up',
        'Thank You Email',
        'Other',
      ],
      default: 'Application Status',
    },

    followUpDate: {
      type: Date,
      required: [true, 'Follow-up date is required'],
    },

    notes: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },

    status: {
      type: String,
      enum: ['Pending', 'Completed'],
      default: 'Pending',
    },

    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

followUpSchema.index({ user: 1, followUpDate: 1 });
followUpSchema.index({ job: 1 });

module.exports = mongoose.model('FollowUp', followUpSchema);
