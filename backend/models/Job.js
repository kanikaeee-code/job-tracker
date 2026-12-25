
const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    // User ownership
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    // Basic job information
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: 150,
    },

    position: {
      type: String,
      required: [true, 'Position is required'],
      trim: true,
      maxlength: 150,
    },

    status: {
      type: String,
      enum: ['Applied', 'Interview', 'Offer', 'Rejected'],
      default: 'Applied',
      index: true,
    },

    jobType: {
      type: String,
      enum: [
        'Full-time',
        'Part-time',
        'Contract',
        'Internship',
        'Remote',
      ],
      default: 'Full-time',
    },

    // Work details
    workMode: {
      type: String,
      enum: ['On-site', 'Hybrid', 'Remote'],
      default: 'On-site',
    },

    location: {
      type: String,
      trim: true,
      default: '',
    },

    experienceLevel: {
      type: String,
      enum: [
        'Fresher',
        'Entry Level',
        'Mid Level',
        'Senior Level',
        'Experienced',
      ],
      default: 'Fresher',
    },

    // Salary details
    salary: {
      type: String,
      default: '',
    },

    salaryCurrency: {
      type: String,
      default: 'INR',
      uppercase: true,
      trim: true,
    },

    // Application details
    jobUrl: {
      type: String,
      trim: true,
      default: '',
    },

    applicationSource: {
      type: String,
      enum: [
        'LinkedIn',
        'Naukri',
        'Company Website',
        'Referral',
        'Indeed',
        'College Placement',
        'Other',
      ],
      default: 'Other',
    },

    appliedDate: {
      type: Date,
      default: Date.now,
      index: true,
    },

    deadline: {
      type: Date,
      default: null,
    },

    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
      default: 'Medium',
    },

    // Recruiter details
    contactPerson: {
      type: String,
      trim: true,
      default: '',
    },

    contactEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },

    // Additional information
    jobDescription: {
      type: String,
      default: '',
    },

    notes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for faster user-specific searches and filtering.
jobSchema.index({ user: 1, status: 1 });
jobSchema.index({ user: 1, appliedDate: -1 });
jobSchema.index({ user: 1, company: 1 });

module.exports = mongoose.model('Job', jobSchema);
