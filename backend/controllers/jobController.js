
const Job = require('../models/Job');
const Transaction = require('../models/Transaction');
const logActivity = require('../utils/activityLogger');

// Fields users are allowed to create or update.
const allowedFields = [
  'company',
  'position',
  'status',
  'jobType',
  'workMode',
  'location',
  'experienceLevel',
  'salary',
  'salaryCurrency',
  'jobUrl',
  'applicationSource',
  'appliedDate',
  'deadline',
  'priority',
  'contactPerson',
  'contactEmail',
  'jobDescription',
  'notes',
];

// Prevent special regex characters in search input.
const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Prepare only permitted fields from request data.
const getAllowedUpdates = (body) => {
  const updates = {};

  for (const field of allowedFields) {
    if (
      Object.prototype.hasOwnProperty.call(body || {}, field)
    ) {
      updates[field] = body[field];
    }
  }

  return updates;
};

// Save application transaction history.
const logTransaction = async (
  userId,
  jobId,
  jobTitle,
  action,
  previousData,
  newData,
  description
) => {
  await Transaction.create({
    user: userId,
    jobId,
    jobTitle,
    action,
    previousData,
    newData,
    description,
  });
};

// GET all jobs with search, filters, sorting and pagination.
const getJobs = async (req, res) => {
  try {
    const {
      search = '',
      status,
      jobType,
      workMode,
      priority,
      location,
      sortBy = 'appliedDate',
      sortOrder = 'desc',
      page = 1,
      limit = 10,
    } = req.query;

    const filter = {
      user: req.user._id,
    };

    if (search.trim()) {
      const searchRegex = new RegExp(
        escapeRegex(search.trim()),
        'i'
      );

      filter.$or = [
        { company: searchRegex },
        { position: searchRegex },
      ];
    }

    if (status) filter.status = status;
    if (jobType) filter.jobType = jobType;
    if (workMode) filter.workMode = workMode;
    if (priority) filter.priority = priority;

    if (location && location.trim()) {
      filter.location = {
        $regex: escapeRegex(location.trim()),
        $options: 'i',
      };
    }

    const allowedSortFields = [
      'appliedDate',
      'createdAt',
      'updatedAt',
      'company',
      'position',
      'status',
      'salary',
      'priority',
    ];

    const selectedSort = allowedSortFields.includes(sortBy)
      ? sortBy
      : 'appliedDate';

    const sortDirection = sortOrder === 'asc' ? 1 : -1;

    const sort = {
      [selectedSort]: sortDirection,
    };

    const currentPage = Math.max(
      1,
      parseInt(page, 10) || 1
    );

    const perPage = Math.min(
      100,
      Math.max(1, parseInt(limit, 10) || 10)
    );

    const skip = (currentPage - 1) * perPage;

    const [jobs, total] = await Promise.all([
      Job.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(perPage),

      Job.countDocuments(filter),
    ]);

    return res.json({
      success: true,
      jobs,
      pagination: {
        total,
        page: currentPage,
        limit: perPage,
        totalPages: Math.ceil(total / perPage),
        hasNextPage: currentPage * perPage < total,
        hasPrevPage: currentPage > 1,
      },
    });

  } catch (error) {
    console.error('Get jobs error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to load applications.',
    });
  }
};

// GET one job.
const getJob = async (req, res) => {
  try {
    const job = await Job.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found.',
      });
    }

    return res.json({
      success: true,
      job,
    });

  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(404).json({
        success: false,
        message: 'Job not found.',
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Unable to load this application.',
    });
  }
};

// CREATE a job.
const createJob = async (req, res) => {
  try {
    const jobData = getAllowedUpdates(req.body);

    const job = await Job.create({
      ...jobData,
      user: req.user._id,
    });

    await logTransaction(
      req.user._id,
      job._id,
      `${job.position} at ${job.company}`,
      'CREATED',
      null,
      job.toObject(),
      `Created application for ${job.position} at ${job.company}`
    );

    // Record activity.
    await logActivity({
      user: req.user._id,
      job: job._id,
      activityType: 'Job Created',
      description: `Created application for ${job.position} at ${job.company}`,
    });

    return res.status(201).json({
      success: true,
      message: 'Job application created successfully.',
      job,
    });

  } catch (error) {
    console.error('Create job error:', error.message);

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE a job.
const updateJob = async (req, res) => {
  try {
    const oldJob = await Job.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!oldJob) {
      return res.status(404).json({
        success: false,
        message: 'Job not found.',
      });
    }

    const updates = getAllowedUpdates(req.body);

    const updatedJob = await Job.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user._id,
      },
      {
        $set: updates,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedJob) {
      return res.status(404).json({
        success: false,
        message: 'Job not found.',
      });
    }

    const statusChanged =
      oldJob.status !== updatedJob.status;

    const action = statusChanged
      ? 'STATUS_CHANGED'
      : 'UPDATED';

    const description = statusChanged
      ? `Status changed from ${oldJob.status} to ${updatedJob.status}`
      : `Updated ${updatedJob.position} at ${updatedJob.company}`;

    await logTransaction(
      req.user._id,
      updatedJob._id,
      `${updatedJob.position} at ${updatedJob.company}`,
      action,
      oldJob.toObject(),
      updatedJob.toObject(),
      description
    );

    // Record activity.
    await logActivity({
      user: req.user._id,
      job: updatedJob._id,
      activityType: statusChanged
        ? 'Status Changed'
        : 'Job Updated',
      description,
      metadata: {
        previousStatus: oldJob.status,
        newStatus: updatedJob.status,
      },
    });

    return res.json({
      success: true,
      message: 'Job application updated successfully.',
      job: updatedJob,
    });

  } catch (error) {
    console.error('Update job error:', error.message);

    if (error.name === 'CastError') {
      return res.status(404).json({
        success: false,
        message: 'Job not found.',
      });
    }

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE a job.
const deleteJob = async (req, res) => {
  try {
    const job = await Job.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found.',
      });
    }

    await logTransaction(
      req.user._id,
      job._id,
      `${job.position} at ${job.company}`,
      'DELETED',
      job.toObject(),
      null,
      `Deleted application for ${job.position} at ${job.company}`
    );

    // Record deletion activity before deleting the job.
    await logActivity({
      user: req.user._id,
      job: job._id,
      activityType: 'Job Deleted',
      description: `Deleted application for ${job.position} at ${job.company}`,
      metadata: {
        action: 'DELETED',
      },
    });

    await Job.deleteOne({
      _id: job._id,
      user: req.user._id,
    });

    return res.json({
      success: true,
      message: 'Job deleted successfully.',
    });

  } catch (error) {
    console.error('Delete job error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to delete this application.',
    });
  }
};

// GET dashboard statistics.
const getStats = async (req, res) => {
  try {
    const uid = req.user._id;

    const [
      total,
      applied,
      interview,
      offer,
      rejected,
    ] = await Promise.all([
      Job.countDocuments({ user: uid }),
      Job.countDocuments({ user: uid, status: 'Applied' }),
      Job.countDocuments({ user: uid, status: 'Interview' }),
      Job.countDocuments({ user: uid, status: 'Offer' }),
      Job.countDocuments({ user: uid, status: 'Rejected' }),
    ]);

    return res.json({
      success: true,
      stats: {
        total,
        applied,
        interview,
        offer,
        rejected,
      },
    });

  } catch (error) {
    console.error('Get stats error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to load application statistics.',
    });
  }
};

module.exports = {
  getJobs,
  getJob,
  createJob,
  updateJob,
  deleteJob,
  getStats,
};
