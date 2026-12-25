
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from 'recharts';

import { getStats, getJobs, deleteJob } from '../api/jobApi';
import { getAnalytics } from '../api/analyticsApi';

import StatsCard from '../components/StatsCard';
import JobCard from '../components/JobCard';
import toast from 'react-hot-toast';

const CHART_COLORS = [
  '#6366f1',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#06b6d4',
  '#8b5cf6',
];

function ChartCard({ title, description, children }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-bold text-gray-900">{title}</h2>
      <p className="mt-1 text-sm text-gray-500">{description}</p>
      <div className="mt-5 h-64">
        {children}
      </div>
    </div>
  );
}

function EmptyChart() {
  return (
    <div className="flex h-full items-center justify-center text-sm text-gray-400">
      Not enough data to display this chart.
    </div>
  );
}

function DistributionChart({ data }) {
  if (!data?.length) return <EmptyChart />;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          dataKey="count"
          nameKey="_id"
          cx="50%"
          cy="50%"
          outerRadius={85}
          innerRadius={45}
          paddingAngle={3}
        >
          {data.map((item, index) => (
            <Cell
              key={`${item._id}-${index}`}
              fill={CHART_COLORS[index % CHART_COLORS.length]}
            />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [analytics, setAnalytics] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [analyticsError, setAnalyticsError] = useState(false);

  const fetchData = async () => {
    setLoading(true);

    try {
      // Load the existing dashboard data first.
      const [statsRes, jobsRes] = await Promise.all([
        getStats(),
        getJobs({
          page: 1,
          limit: 4,
          sortBy: 'createdAt',
          sortOrder: 'desc',
        }),
      ]);

      setStats(statsRes.data.stats);
      setRecent(jobsRes.data.jobs || []);
      setError(false);

      // Load advanced analytics separately.
      try {
        const analyticsRes = await getAnalytics();
        setAnalytics(analyticsRes);
        setAnalyticsError(false);
      } catch (analyticsErr) {
        console.error('Analytics error:', analyticsErr);
        setAnalyticsError(true);
      }
    } catch (err) {
      console.error('Dashboard error:', err);
      setError(true);
      toast.error('Unable to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this application?')) {
      return;
    }

    try {
      await deleteJob(id);
      toast.success('Application deleted successfully!');
      await fetchData();
    } catch (err) {
      toast.error(
        err.response?.data?.message || 'Failed to delete application'
      );
    }
  };

  const total = stats?.total || 0;
  const offerRate = total > 0
    ? ((stats?.offer || 0) / total) * 100
    : 0;

  const statusData = [
    { label: 'Applied', value: stats?.applied || 0, color: 'bg-blue-500' },
    { label: 'Interview', value: stats?.interview || 0, color: 'bg-amber-400' },
    { label: 'Offer', value: stats?.offer || 0, color: 'bg-emerald-500' },
    { label: 'Rejected', value: stats?.rejected || 0, color: 'bg-red-500' },
  ];

  const monthlyData = analytics?.monthlyApplications || [];
  const jobTypeData = analytics?.distributions?.jobType || [];
  const workModeData = analytics?.distributions?.workMode || [];
  const upcomingInterviews = analytics?.upcomingInterviews || [];
  const pendingFollowUps = analytics?.pendingFollowUps || [];

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
          <p className="text-sm text-gray-500">
            Loading your dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (error && !stats) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4">
        <p className="text-lg font-semibold text-gray-800">
          Unable to load dashboard
        </p>
        <p className="mt-2 text-sm text-gray-500">
          Please check your connection and try again.
        </p>
        <button
          onClick={fetchData}
          className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-indigo-600">
              OVERVIEW
            </p>

            <h1 className="mt-1 text-3xl font-bold tracking-tight text-gray-900">
              Dashboard
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Track your job applications and monitor your progress.
            </p>
          </div>

          <Link
            to="/add"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <span className="text-lg">+</span>
            Add New Job
          </Link>
        </div>

        {/* MAIN STATISTICS */}
        <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          <StatsCard label="Total Applications" value={total} color="gray" />
          <StatsCard label="Applied" value={stats?.applied || 0} color="blue" />
          <StatsCard label="Interviews" value={stats?.interview || 0} color="yellow" />
          <StatsCard label="Offers" value={stats?.offer || 0} color="green" />
          <StatsCard label="Rejected" value={stats?.rejected || 0} color="red" />
        </div>

        {/* APPLICATION OVERVIEW */}
        <div className="mb-8 grid grid-cols-1 gap-5 lg:grid-cols-3">

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm lg:col-span-2">
            <div className="mb-6">
              <h2 className="text-lg font-bold text-gray-900">
                Application Overview
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Breakdown of your application statuses.
              </p>
            </div>

            <div className="mb-6 flex h-3 overflow-hidden rounded-full bg-gray-100">
              {statusData.map((item) => (
                <div
                  key={item.label}
                  className={`${item.color} transition-all duration-500`}
                  style={{
                    width: total > 0
                      ? `${(item.value / total) * 100}%`
                      : '0%',
                  }}
                  title={`${item.label}: ${item.value}`}
                />
              ))}
            </div>

            <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
              {statusData.map((item) => (
                <div key={item.label}>
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${item.color}`} />
                    <span className="text-xs text-gray-500">
                      {item.label}
                    </span>
                  </div>

                  <p className="mt-2 text-2xl font-bold text-gray-900">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* OFFER RATE */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900">
              Offer Rate
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Offers compared to all applications.
            </p>

            <div className="mt-7 flex items-center justify-center">
              <div
                className="relative flex h-36 w-36 items-center justify-center rounded-full"
                style={{
                  background: `conic-gradient(#6366f1 ${offerRate}%, #eef2ff ${offerRate}% 100%)`,
                }}
              >
                <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-white">
                  <span className="text-3xl font-bold text-gray-900">
                    {offerRate.toFixed(1)}%
                  </span>
                  <span className="text-xs text-gray-400">
                    Offer rate
                  </span>
                </div>
              </div>
            </div>

            <p className="mt-5 text-center text-xs text-gray-500">
              {stats?.offer || 0} offers out of {total} applications
            </p>
          </div>
        </div>

        {/* ADVANCED ANALYTICS */}
        <div className="mb-8">
          <div className="mb-5">
            <p className="text-sm font-medium text-indigo-600">
              PERFORMANCE INSIGHTS
            </p>
            <h2 className="mt-1 text-2xl font-bold text-gray-900">
              Advanced Analytics
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Understand your job search trends and application patterns.
            </p>
          </div>

          {analyticsError ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
              Advanced analytics could not be loaded. Your main dashboard is
              still available. Check the analytics API and try refreshing.
            </div>
          ) : (
            <>
              {/* MONTHLY APPLICATION TREND */}
              <div className="mb-5 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-bold text-gray-900">
                  Monthly Application Trend
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  Applications submitted over the last 12 months.
                </p>

                <div className="mt-5 h-72">
                  {monthlyData.length === 0 ? (
                    <EmptyChart />
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={monthlyData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Line
                          type="monotone"
                          dataKey="applications"
                          name="Applications"
                          stroke="#6366f1"
                          strokeWidth={3}
                          dot={{ r: 4 }}
                          activeDot={{ r: 6 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              {/* DISTRIBUTION CHARTS */}
              <div className="mb-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
                <ChartCard
                  title="Job Type Distribution"
                  description="Applications by employment type."
                >
                  <DistributionChart data={jobTypeData} />
                </ChartCard>

                <ChartCard
                  title="Work Mode Distribution"
                  description="On-site, hybrid and remote applications."
                >
                  <DistributionChart data={workModeData} />
                </ChartCard>
              </div>

              {/* INTERVIEW AND FOLLOW-UP STATISTICS */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

                <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                  <h3 className="text-lg font-bold text-gray-900">
                    Interview Statistics
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Your interview activity and completion rate.
                  </p>

                  <div className="mt-5 grid grid-cols-2 gap-4">
                    <div className="rounded-xl bg-indigo-50 p-4">
                      <p className="text-sm text-indigo-600">Total Interviews</p>
                      <p className="mt-1 text-2xl font-bold text-indigo-900">
                        {analytics?.interviews?.total || 0}
                      </p>
                    </div>

                    <div className="rounded-xl bg-emerald-50 p-4">
                      <p className="text-sm text-emerald-600">Completed</p>
                      <p className="mt-1 text-2xl font-bold text-emerald-900">
                        {analytics?.interviews?.completed || 0}
                      </p>
                    </div>

                    <div className="rounded-xl bg-amber-50 p-4">
                      <p className="text-sm text-amber-600">Scheduled</p>
                      <p className="mt-1 text-2xl font-bold text-amber-900">
                        {analytics?.interviews?.scheduled || 0}
                      </p>
                    </div>

                    <div className="rounded-xl bg-sky-50 p-4">
                      <p className="text-sm text-sky-600">Completion Rate</p>
                      <p className="mt-1 text-2xl font-bold text-sky-900">
                        {analytics?.interviews?.completionRate || 0}%
                      </p>
                    </div>
                  </div>

                  <Link
                    to="/interviews"
                    className="mt-5 inline-flex text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                  >
                    Manage Interviews →
                  </Link>
                </div>

                <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                  <h3 className="text-lg font-bold text-gray-900">
                    Follow-up Statistics
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Monitor your recruiter follow-up progress.
                  </p>

                  <div className="mt-5 grid grid-cols-2 gap-4">
                    <div className="rounded-xl bg-indigo-50 p-4">
                      <p className="text-sm text-indigo-600">Total Follow-ups</p>
                      <p className="mt-1 text-2xl font-bold text-indigo-900">
                        {analytics?.followUps?.total || 0}
                      </p>
                    </div>

                    <div className="rounded-xl bg-emerald-50 p-4">
                      <p className="text-sm text-emerald-600">Completed</p>
                      <p className="mt-1 text-2xl font-bold text-emerald-900">
                        {analytics?.followUps?.completed || 0}
                      </p>
                    </div>

                    <div className="rounded-xl bg-amber-50 p-4">
                      <p className="text-sm text-amber-600">Pending</p>
                      <p className="mt-1 text-2xl font-bold text-amber-900">
                        {analytics?.followUps?.pending || 0}
                      </p>
                    </div>

                    <div className="rounded-xl bg-sky-50 p-4">
                      <p className="text-sm text-sky-600">Completion Rate</p>
                      <p className="mt-1 text-2xl font-bold text-sky-900">
                        {analytics?.followUps?.completionRate || 0}%
                      </p>
                    </div>
                  </div>

                  <Link
                    to="/followups"
                    className="mt-5 inline-flex text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                  >
                    Manage Follow-ups →
                  </Link>
                </div>
              </div>

              {/* UPCOMING INTERVIEWS AND PENDING FOLLOW-UPS */}
              <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">

                <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-lg font-bold text-gray-900">
                      Upcoming Interviews
                    </h3>
                    <Link
                      to="/interviews"
                      className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                    >
                      View All
                    </Link>
                  </div>

                  {upcomingInterviews.length === 0 ? (
                    <p className="mt-5 text-sm text-gray-400">
                      No upcoming interviews.
                    </p>
                  ) : (
                    <div className="mt-4 space-y-3">
                      {upcomingInterviews.map((interview) => (
                        <div
                          key={interview._id}
                          className="rounded-xl bg-slate-50 p-4"
                        >
                          <p className="font-semibold text-gray-900">
                            {interview.job?.company || 'Company'}
                          </p>
                          <p className="mt-1 text-sm text-gray-600">
                            {interview.job?.position || 'Position'}
                          </p>
                          <p className="mt-2 text-xs text-indigo-600">
                            {new Date(interview.scheduledAt).toLocaleString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-lg font-bold text-gray-900">
                      Pending Follow-ups
                    </h3>
                    <Link
                      to="/followups"
                      className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                    >
                      View All
                    </Link>
                  </div>

                  {pendingFollowUps.length === 0 ? (
                    <p className="mt-5 text-sm text-gray-400">
                      No upcoming pending follow-ups.
                    </p>
                  ) : (
                    <div className="mt-4 space-y-3">
                      {pendingFollowUps.map((followUp) => (
                        <div
                          key={followUp._id}
                          className="rounded-xl bg-slate-50 p-4"
                        >
                          <p className="font-semibold text-gray-900">
                            {followUp.job?.company || 'Company'}
                          </p>
                          <p className="mt-1 text-sm text-gray-600">
                            {followUp.followUpType}
                          </p>
                          <p className="mt-2 text-xs text-indigo-600">
                            Due: {new Date(followUp.followUpDate).toLocaleDateString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* RECENT APPLICATIONS */}
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Recent Applications
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Your latest job application activity.
            </p>
          </div>

          <Link
            to="/applications"
            className="shrink-0 text-sm font-semibold text-indigo-600 transition hover:text-indigo-800"
          >
            View All →
          </Link>
        </div>

        {recent.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-16 text-center">
            <div className="mb-4 text-5xl">📋</div>

            <h3 className="text-lg font-semibold text-gray-800">
              No applications yet
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Start tracking your job search by adding your first application.
            </p>

            <Link
              to="/add"
              className="mt-5 inline-flex rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Add Your First Job
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {recent.map((job) => (
              <JobCard
                key={job._id}
                job={job}
                onDelete={handleDelete}
                onStatusChange={fetchData}
              />
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
