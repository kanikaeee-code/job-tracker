
const mongoose = require('mongoose');

const Job = require('../models/Job');
const Interview = require('../models/Interview');
const FollowUp = require('../models/FollowUp');

// Helper: count records grouped by a field.
const getGroupedCounts = async (Model, userId, field) => {
  return Model.aggregate([
    {
      $match: {
        user: new mongoose.Types.ObjectId(userId),
      },
    },
    {
      $group: {
        _id: {
          $ifNull: [`$${field}`, 'Not specified'],
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1 } },
  ]);
};

// GET all dashboard analytics for the logged-in user.
const getAnalytics = async (req, res) => {
  try {
    const userId = req.user._id;
    const userObjectId = new mongoose.Types.ObjectId(userId);
    const now = new Date();

    // Start of the current month.
    const currentMonthStart = new Date(
      now.getFullYear(),
      now.getMonth(),
      1
    );

    // Start of the 12-month reporting period.
    const twelveMonthsAgo = new Date(
      now.getFullYear(),
      now.getMonth() - 11,
      1
    );

    const [
      totalJobs,
      monthlyApplications,
      statusDistribution,
      jobTypeDistribution,
      workModeDistribution,
      priorityDistribution,
      locationDistribution,
      totalInterviews,
      interviewStatusDistribution,
      totalFollowUps,
      followUpStatusDistribution,
      upcomingInterviews,
      pendingFollowUps,
      currentMonthApplications,
    ] = await Promise.all([
      // Total applications.
      Job.countDocuments({ user: userObjectId }),

      // Monthly applications for the last 12 months.
      Job.aggregate([
        {
          $match: {
            user: userObjectId,
            appliedDate: { $gte: twelveMonthsAgo },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: '$appliedDate' },
              month: { $month: '$appliedDate' },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),

      getGroupedCounts(Job, userId, 'status'),
      getGroupedCounts(Job, userId, 'jobType'),
      getGroupedCounts(Job, userId, 'workMode'),
      getGroupedCounts(Job, userId, 'priority'),
      getGroupedCounts(Job, userId, 'location'),

      // Interview statistics.
      Interview.countDocuments({ user: userObjectId }),

      Interview.aggregate([
        {
          $match: { user: userObjectId },
        },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
      ]),

      // Follow-up statistics.
      FollowUp.countDocuments({ user: userObjectId }),

      FollowUp.aggregate([
        {
          $match: { user: userObjectId },
        },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
      ]),

      // Upcoming interviews.
      Interview.find({
        user: userObjectId,
        scheduledAt: { $gte: now },
        status: { $in: ['Scheduled', 'Rescheduled'] },
      })
        .populate('job', 'company position')
        .sort({ scheduledAt: 1 })
        .limit(5)
        .lean(),

      // Pending follow-ups.
      FollowUp.find({
        user: userObjectId,
        status: 'Pending',
        followUpDate: { $gte: now },
      })
        .populate('job', 'company position')
        .sort({ followUpDate: 1 })
        .limit(5)
        .lean(),

      // Applications created this month.
      Job.countDocuments({
        user: userObjectId,
        appliedDate: { $gte: currentMonthStart },
      }),
    ]);

    // Fill missing months with zero applications.
    const monthlyData = [];

    for (let i = 0; i < 12; i++) {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - 11 + i,
        1
      );

      const year = date.getFullYear();
      const month = date.getMonth() + 1;

      const found = monthlyApplications.find(
        (item) =>
          item._id.year === year &&
          item._id.month === month
      );

      monthlyData.push({
        month: date.toLocaleString('en-IN', {
          month: 'short',
          year: 'numeric',
        }),
        applications: found ? found.count : 0,
      });
    }

    // Interview metrics.
    const completedInterviews =
      interviewStatusDistribution.find(
        (item) => item._id === 'Completed'
      )?.count || 0;

    const scheduledInterviews =
      interviewStatusDistribution.find(
        (item) => item._id === 'Scheduled'
      )?.count || 0;

    const cancelledInterviews =
      interviewStatusDistribution.find(
        (item) => item._id === 'Cancelled'
      )?.count || 0;

    const rescheduledInterviews =
      interviewStatusDistribution.find(
        (item) => item._id === 'Rescheduled'
      )?.count || 0;

    const interviewCompletionRate =
      totalInterviews > 0
        ? Number(
            ((completedInterviews / totalInterviews) * 100).toFixed(1)
          )
        : 0;

    // Follow-up metrics.
    const completedFollowUps =
      followUpStatusDistribution.find(
        (item) => item._id === 'Completed'
      )?.count || 0;

    const pendingFollowUpCount =
      followUpStatusDistribution.find(
        (item) => item._id === 'Pending'
      )?.count || 0;

    const followUpCompletionRate =
      totalFollowUps > 0
        ? Number(
            ((completedFollowUps / totalFollowUps) * 100).toFixed(1)
          )
        : 0;

    return res.status(200).json({
      success: true,

      summary: {
        totalJobs,
        currentMonthApplications,
      },

      monthlyApplications: monthlyData,

      distributions: {
        status: statusDistribution,
        jobType: jobTypeDistribution,
        workMode: workModeDistribution,
        priority: priorityDistribution,
        location: locationDistribution.slice(0, 5),
      },

      interviews: {
        total: totalInterviews,
        completed: completedInterviews,
        scheduled: scheduledInterviews,
        cancelled: cancelledInterviews,
        rescheduled: rescheduledInterviews,
        completionRate: interviewCompletionRate,
        statusDistribution: interviewStatusDistribution,
      },

      followUps: {
        total: totalFollowUps,
        completed: completedFollowUps,
        pending: pendingFollowUpCount,
        completionRate: followUpCompletionRate,
        statusDistribution: followUpStatusDistribution,
      },

      upcomingInterviews,
      pendingFollowUps,
    });
  } catch (error) {
    console.error('Get analytics error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to load dashboard analytics.',
    });
  }
};

module.exports = { getAnalytics };
