
const Interview = require('../models/Interview');
const Job = require('../models/Job');
const logActivity = require('../utils/activityLogger');

// CREATE INTERVIEW
const createInterview = async (req, res) => {
  try {
    const {
      job,
      interviewType,
      scheduledAt,
      duration,
      location,
      meetingLink,
      interviewer,
      notes,
    } = req.body;

    if (!job || !interviewType || !scheduledAt) {
      return res.status(400).json({
        message: 'Job, interview type and scheduled date are required',
      });
    }

    // Check whether the job belongs to the logged-in user.
    const existingJob = await Job.findOne({
      _id: job,
      user: req.user._id,
    });

    if (!existingJob) {
      return res.status(404).json({
        message: 'Job application not found',
      });
    }

    const interview = await Interview.create({
      user: req.user._id,
      job,
      interviewType,
      scheduledAt,
      duration,
      location,
      meetingLink,
      interviewer,
      notes,
    });

    // Record activity.
    await logActivity({
      user: req.user._id,
      job: interview.job,
      activityType: 'Interview Scheduled',
      description: `Scheduled ${interview.interviewType} interview for ${existingJob.position} at ${existingJob.company}`,
    });

    const populatedInterview = await Interview.findById(interview._id)
      .populate('job', 'company position status');

    res.status(201).json({
      message: 'Interview scheduled successfully',
      interview: populatedInterview,
    });
  } catch (error) {
    console.error('Create interview error:', error.message);

    res.status(500).json({
      message: error.message,
    });
  }
};

// GET ALL INTERVIEWS
const getInterviews = async (req, res) => {
  try {
    const { status, sortOrder = 'asc' } = req.query;

    const query = {
      user: req.user._id,
    };

    if (status) {
      query.status = status;
    }

    const interviews = await Interview.find(query)
      .populate('job', 'company position status')
      .sort({
        scheduledAt: sortOrder === 'desc' ? -1 : 1,
      });

    res.status(200).json({
      count: interviews.length,
      interviews,
    });
  } catch (error) {
    console.error('Get interviews error:', error.message);

    res.status(500).json({
      message: error.message,
    });
  }
};

// GET SINGLE INTERVIEW
const getInterview = async (req, res) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).populate('job', 'company position status');

    if (!interview) {
      return res.status(404).json({
        message: 'Interview not found',
      });
    }

    res.status(200).json({ interview });
  } catch (error) {
    console.error('Get interview error:', error.message);

    res.status(500).json({
      message: error.message,
    });
  }
};

// UPDATE INTERVIEW
const updateInterview = async (req, res) => {
  try {
    const allowedFields = [
      'interviewType',
      'scheduledAt',
      'duration',
      'location',
      'meetingLink',
      'interviewer',
      'notes',
      'status',
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const interview = await Interview.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user._id,
      },
      updates,
      {
        new: true,
        runValidators: true,
      }
    ).populate('job', 'company position status');

    if (!interview) {
      return res.status(404).json({
        message: 'Interview not found',
      });
    }

    const jobId = interview.job?._id || interview.job;
    const jobName = interview.job
      ? `${interview.job.position} at ${interview.job.company}`
      : 'job application';

    // Record activity.
    await logActivity({
      user: req.user._id,
      job: jobId,
      activityType: 'Interview Updated',
      description: `Updated interview for ${jobName}`,
    });

    res.status(200).json({
      message: 'Interview updated successfully',
      interview,
    });
  } catch (error) {
    console.error('Update interview error:', error.message);

    res.status(500).json({
      message: error.message,
    });
  }
};

// DELETE INTERVIEW
const deleteInterview = async (req, res) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!interview) {
      return res.status(404).json({
        message: 'Interview not found',
      });
    }

    // Record activity before deleting.
    await logActivity({
      user: req.user._id,
      job: interview.job,
      activityType: 'Interview Deleted',
      description: 'Interview deleted',
    });

    await Interview.deleteOne({
      _id: interview._id,
      user: req.user._id,
    });

    res.status(200).json({
      message: 'Interview deleted successfully',
    });
  } catch (error) {
    console.error('Delete interview error:', error.message);

    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  createInterview,
  getInterviews,
  getInterview,
  updateInterview,
  deleteInterview,
};
