
const Activity = require('../models/Activity');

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
    // Activity logging should not interrupt the main operation.
    console.error('Activity logging error:', error.message);
    return null;
  }
};

module.exports = logActivity;
