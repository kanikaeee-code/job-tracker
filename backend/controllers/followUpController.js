
const FollowUp = require('../models/FollowUp');
const Job = require('../models/Job');
const logActivity = require('../utils/activityLogger');

// CREATE FOLLOW-UP
exports.createFollowUp = async (req, res) => {
  try {
    const {
      job,
      followUpType,
      followUpDate,
      notes,
    } = req.body;

    if (!job || !followUpDate) {
      return res.status(400).json({
        success: false,
        message: 'Job and follow-up date are required',
      });
    }

    const jobExists = await Job.findOne({
      _id: job,
      user: req.user.id,
    });

    if (!jobExists) {
      return res.status(404).json({
        success: false,
        message: 'Job application not found',
      });
    }

    const followUp = await FollowUp.create({
      user: req.user.id,
      job,
      followUpType,
      followUpDate,
      notes,
    });

    // Record activity.
    await logActivity({
      user: req.user.id,
      job: followUp.job,
      activityType: 'Follow-up Created',
      description: `Created ${followUp.followUpType} follow-up for ${jobExists.position} at ${jobExists.company}`,
    });

    const populatedFollowUp = await FollowUp.findById(
      followUp._id
    ).populate('job', 'company position status');

    res.status(201).json({
      success: true,
      message: 'Follow-up created successfully',
      followUp: populatedFollowUp,
    });
  } catch (error) {
    console.error('Create follow-up error:', error.message);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL FOLLOW-UPS
exports.getFollowUps = async (req, res) => {
  try {
    const filter = {
      user: req.user.id,
    };

    if (req.query.status) {
      filter.status = req.query.status;
    }

    if (req.query.job) {
      filter.job = req.query.job;
    }

    const followUps = await FollowUp.find(filter)
      .populate('job', 'company position status')
      .sort({ followUpDate: 1 });

    const now = new Date();

    const formattedFollowUps = followUps.map((item) => {
      const followUp = item.toObject();

      followUp.isOverdue =
        followUp.status === 'Pending' &&
        new Date(followUp.followUpDate) < now;

      return followUp;
    });

    res.status(200).json({
      success: true,
      count: formattedFollowUps.length,
      followUps: formattedFollowUps,
    });
  } catch (error) {
    console.error('Get follow-ups error:', error.message);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET SINGLE FOLLOW-UP
exports.getFollowUp = async (req, res) => {
  try {
    const followUp = await FollowUp.findOne({
      _id: req.params.id,
      user: req.user.id,
    }).populate('job', 'company position status');

    if (!followUp) {
      return res.status(404).json({
        success: false,
        message: 'Follow-up not found',
      });
    }

    res.status(200).json({
      success: true,
      followUp,
    });
  } catch (error) {
    console.error('Get follow-up error:', error.message);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE FOLLOW-UP
exports.updateFollowUp = async (req, res) => {
  try {
    const {
      job,
      followUpType,
      followUpDate,
      notes,
      status,
    } = req.body;

    const followUp = await FollowUp.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!followUp) {
      return res.status(404).json({
        success: false,
        message: 'Follow-up not found',
      });
    }

    if (job) {
      const jobExists = await Job.findOne({
        _id: job,
        user: req.user.id,
      });

      if (!jobExists) {
        return res.status(404).json({
          success: false,
          message: 'Job application not found',
        });
      }

      followUp.job = job;
    }

    if (followUpType !== undefined) {
      followUp.followUpType = followUpType;
    }

    if (followUpDate !== undefined) {
      followUp.followUpDate = followUpDate;
    }

    if (notes !== undefined) {
      followUp.notes = notes;
    }

    if (status !== undefined) {
      followUp.status = status;

      followUp.completedAt =
        status === 'Completed' ? new Date() : null;
    }

    await followUp.save();

    // Record activity.
    await logActivity({
      user: req.user.id,
      job: followUp.job,
      activityType:
        status === 'Completed'
          ? 'Follow-up Completed'
          : 'Follow-up Updated',
      description:
        status === 'Completed'
          ? 'Completed a follow-up'
          : 'Updated a follow-up',
    });

    const updatedFollowUp = await FollowUp.findById(
      followUp._id
    ).populate('job', 'company position status');

    res.status(200).json({
      success: true,
      message: 'Follow-up updated successfully',
      followUp: updatedFollowUp,
    });
  } catch (error) {
    console.error('Update follow-up error:', error.message);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE FOLLOW-UP
exports.deleteFollowUp = async (req, res) => {
  try {
    const followUp = await FollowUp.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!followUp) {
      return res.status(404).json({
        success: false,
        message: 'Follow-up not found',
      });
    }

    // Record activity before deleting.
    await logActivity({
      user: req.user.id,
      job: followUp.job,
      activityType: 'Follow-up Deleted',
      description: 'Follow-up deleted',
    });

    await FollowUp.deleteOne({
      _id: followUp._id,
      user: req.user.id,
    });

    res.status(200).json({
      success: true,
      message: 'Follow-up deleted successfully',
    });
  } catch (error) {
    console.error('Delete follow-up error:', error.message);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
