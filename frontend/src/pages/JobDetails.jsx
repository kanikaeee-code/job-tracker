
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';

import { getJob, deleteJob } from '../api/jobApi';
import { getInterviews } from '../api/interviewApi';
import { getFollowUps } from '../api/followUpApi';
import { getJobActivities } from '../api/activityApi';

export default function JobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [interviews, setInterviews] = useState([]);
  const [followUps, setFollowUps] = useState([]);
  const [activities, setActivities] = useState([]);

  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchJobDetails();
  }, [id]);

  const fetchJobDetails = async () => {
    try {
      setLoading(true);

      const results = await Promise.allSettled([
        getJob(id),
        getInterviews(),
        getFollowUps(),
        getJobActivities(id),
      ]);

      if (results[0].status === 'fulfilled') {
        setJob(results[0].value.data.job);
      } else {
        throw results[0].reason;
      }

      if (results[1].status === 'fulfilled') {
        const interviewData =
          results[1].value.data.interviews || [];

        setInterviews(
          interviewData.filter(
            (item) =>
              String(item.job?._id || item.job) === String(id)
          )
        );
      } else {
        setInterviews([]);
      }

      if (results[2].status === 'fulfilled') {
        const followUpData =
          results[2].value.data.followUps || [];

        setFollowUps(
          followUpData.filter(
            (item) =>
              String(item.job?._id || item.job) === String(id)
          )
        );
      } else {
        setFollowUps([]);
      }

      if (results[3].status === 'fulfilled') {
        setActivities(
          results[3].value.data.activities || []
        );
      } else {
        setActivities([]);
      }
    } catch (error) {
      console.error('Job details error:', error);

      toast.error(
        error.response?.data?.message ||
          'Unable to load job details.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to permanently delete this job application?'
    );

    if (!confirmed) return;

    try {
      setDeleting(true);

      await deleteJob(id);

      toast.success('Job application deleted successfully!');
      navigate('/applications');
    } catch (error) {
      console.error('Delete job error:', error);

      toast.error(
        error.response?.data?.message ||
          'Unable to delete job application.'
      );
    } finally {
      setDeleting(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return 'Not specified';

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Not specified';
    }

    return parsedDate.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatDateTime = (date) => {
    if (!date) return 'Not scheduled';

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Not scheduled';
    }

    return parsedDate.toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      Applied: 'bg-blue-100 text-blue-700',
      Interview: 'bg-purple-100 text-purple-700',
      Offer: 'bg-green-100 text-green-700',
      Rejected: 'bg-red-100 text-red-700',
      Pending: 'bg-yellow-100 text-yellow-700',
      Completed: 'bg-green-100 text-green-700',
    };

    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-lg font-medium text-gray-500">
          Loading job details...
        </p>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-2xl font-bold text-gray-800">
          Job Application Not Found
        </h2>

        <Link
          to="/applications"
          className="mt-4 inline-block text-blue-600 hover:underline"
        >
          Back to Applications
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 p-4 md:p-8">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to="/applications"
            className="mb-3 inline-block text-sm text-blue-600 hover:underline"
          >
            ← Back to Applications
          </Link>

          <h1 className="text-3xl font-bold text-gray-900">
            {job.position}
          </h1>

          <p className="mt-1 text-lg text-gray-500">
            {job.company}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to={`/edit/${job._id}`}
            className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700"
          >
            Edit Job
          </Link>

          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="rounded-lg bg-red-600 px-5 py-2.5 font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {deleting ? 'Deleting...' : 'Delete Job'}
          </button>
        </div>
      </div>

      {/* Job Overview */}
      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-gray-800">
            Job Overview
          </h2>

          <span
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ${getStatusColor(job.status)}`}
          >
            {job.status}
          </span>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <Detail label="Company" value={job.company} />
          <Detail label="Position" value={job.position} />
          <Detail label="Job Type" value={job.jobType} />
          <Detail label="Work Mode" value={job.workMode} />
          <Detail label="Location" value={job.location} />
          <Detail label="Experience Level" value={job.experienceLevel} />

          <Detail
            label="Salary"
            value={
              job.salary
                ? `${job.salaryCurrency || 'INR'} ${job.salary}`
                : 'Not specified'
            }
          />

          <Detail label="Priority" value={job.priority} />
          <Detail
            label="Application Source"
            value={job.applicationSource}
          />
          <Detail
            label="Applied Date"
            value={formatDate(job.appliedDate)}
          />
          <Detail
            label="Application Deadline"
            value={formatDate(job.deadline)}
          />
          <Detail
            label="Contact Person"
            value={job.contactPerson}
          />
          <Detail
            label="Contact Email"
            value={job.contactEmail}
          />
        </div>

        {job.jobUrl && (
          <div className="mt-6 border-t border-gray-100 pt-5">
            <p className="mb-2 text-sm font-medium text-gray-500">
              Job Posting
            </p>

            <a
              href={job.jobUrl}
              target="_blank"
              rel="noreferrer"
              className="break-all text-blue-600 hover:underline"
            >
              {job.jobUrl}
            </a>
          </div>
        )}

        {job.jobDescription && (
          <div className="mt-6 border-t border-gray-100 pt-5">
            <h3 className="mb-2 font-semibold text-gray-800">
              Job Description
            </h3>

            <p className="whitespace-pre-wrap text-gray-600">
              {job.jobDescription}
            </p>
          </div>
        )}

        {job.notes && (
          <div className="mt-6 border-t border-gray-100 pt-5">
            <h3 className="mb-2 font-semibold text-gray-800">
              Notes
            </h3>

            <p className="whitespace-pre-wrap text-gray-600">
              {job.notes}
            </p>
          </div>
        )}
      </section>

      {/* Interview History */}
      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-5 text-xl font-bold text-gray-800">
          Interview History
        </h2>

        {interviews.length === 0 ? (
          <p className="text-gray-500">
            No interviews scheduled for this application.
          </p>
        ) : (
          <div className="space-y-4">
            {interviews.map((interview) => (
              <div
                key={interview._id}
                className="rounded-lg border border-gray-200 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-semibold text-gray-800">
                    {interview.type || 'Interview'}
                  </h3>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusColor(interview.status)}`}
                  >
                    {interview.status || 'Scheduled'}
                  </span>
                </div>

                <p className="mt-2 text-sm text-gray-600">
                  <strong>Date:</strong>{' '}
                  {formatDateTime(interview.scheduledAt)}
                </p>

                {interview.location && (
                  <p className="mt-1 text-sm text-gray-600">
                    <strong>Location:</strong> {interview.location}
                  </p>
                )}

                {interview.notes && (
                  <p className="mt-2 text-sm text-gray-600">
                    {interview.notes}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Follow-up History */}
      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-5 text-xl font-bold text-gray-800">
          Follow-up History
        </h2>

        {followUps.length === 0 ? (
          <p className="text-gray-500">
            No follow-ups recorded for this application.
          </p>
        ) : (
          <div className="space-y-4">
            {followUps.map((followUp) => (
              <div
                key={followUp._id}
                className="rounded-lg border border-gray-200 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-semibold text-gray-800">
                    {followUp.title ||
                      followUp.type ||
                      'Follow-up'}
                  </h3>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusColor(followUp.status)}`}
                  >
                    {followUp.status || 'Pending'}
                  </span>
                </div>

                <p className="mt-2 text-sm text-gray-600">
                  <strong>Due Date:</strong>{' '}
                  {formatDate(followUp.dueDate)}
                </p>

                {followUp.description && (
                  <p className="mt-2 text-sm text-gray-600">
                    {followUp.description}
                  </p>
                )}

                {followUp.notes && (
                  <p className="mt-2 text-sm text-gray-600">
                    {followUp.notes}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Activity Timeline */}
      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-6 text-xl font-bold text-gray-800">
          Activity Timeline
        </h2>

        {activities.length === 0 ? (
          <p className="text-gray-500">
            No activity recorded yet.
          </p>
        ) : (
          <div className="relative space-y-6 border-l-2 border-blue-100 pl-6">
            {activities.map((activity) => (
              <div key={activity._id} className="relative">
                <span className="absolute -left-[33px] top-1 h-4 w-4 rounded-full border-2 border-white bg-blue-500" />

                <div>
                  <h3 className="font-semibold text-gray-800">
                    {activity.activityType}
                  </h3>

                  <p className="mt-1 text-sm text-gray-600">
                    {activity.description}
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    {formatDateTime(activity.createdAt)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div>
      <p className="mb-1 text-sm font-medium text-gray-500">
        {label}
      </p>

      <p className="break-words font-semibold text-gray-800">
        {value || 'Not specified'}
      </p>
    </div>
  );
}
