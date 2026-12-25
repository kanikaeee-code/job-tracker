
const Activity = require('../models/Activity');

// Create an activity record
const logActivity = async ({
  user,
  job,
  activityType,
  description,
  metadata = {},
}) => {
  try {
    return await Activity.create({
      user,
      job,
      activityType,
      description,
      metadata,
    });
  } catch (error) {
    console.error('Activity logging error:', error.message);
    return null;
  }
};

// Get activities for a particular job
const getJobActivities = async (req, res) => {
  try {
    const { jobId } = req.params;

    const activities = await Activity.find({
      user: req.user.id,
      job: jobId,
    })
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: activities.length,
      activities,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch job activities',
      error: error.message,
    });
  }
};

module.exports = {
  logActivity,
  getJobActivities,
};
