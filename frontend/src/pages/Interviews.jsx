
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

import InterviewForm from '../components/InterviewForm';

import {
  getInterviews,
  createInterview,
  updateInterview,
  deleteInterview,
} from '../api/interviewApi';

import { getJobs } from '../api/jobApi';

const STATUS_OPTIONS = [
  'Scheduled',
  'Completed',
  'Cancelled',
  'Rescheduled',
];

const getStatusStyle = (status) => {
  const styles = {
    Scheduled: 'bg-blue-100 text-blue-700',
    Completed: 'bg-green-100 text-green-700',
    Cancelled: 'bg-red-100 text-red-700',
    Rescheduled: 'bg-yellow-100 text-yellow-700',
  };

  return styles[status] || 'bg-gray-100 text-gray-700';
};

export default function Interviews() {
  const [interviews, setInterviews] = useState([]);
  const [jobs, setJobs] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [editingInterview, setEditingInterview] = useState(null);

  // Upcoming interviews
  const upcomingInterviews = interviews.filter((interview) => {
    return (
      interview.status === 'Scheduled' &&
      new Date(interview.scheduledAt) >= new Date()
    );
  });

  // Find the nearest upcoming interview
  const nextInterview = [...upcomingInterviews].sort(
    (a, b) =>
      new Date(a.scheduledAt) - new Date(b.scheduledAt)
  )[0];

  // Fetch interviews and jobs
  const fetchData = async () => {
    try {
      setLoading(true);

      const [interviewRes, jobRes] = await Promise.all([
        getInterviews(),
        getJobs({ page: 1, limit: 100 }),
      ]);

      setInterviews(interviewRes.data.interviews || []);
      setJobs(jobRes.data.jobs || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Failed to load interviews'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Schedule a new interview
  const handleCreate = async (formData) => {
    try {
      setSubmitting(true);

      await createInterview(formData);

      toast.success('Interview scheduled successfully!');

      await fetchData();
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Failed to schedule interview'
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Update an existing interview
  const handleUpdate = async (formData) => {
    try {
      setSubmitting(true);

      await updateInterview(editingInterview._id, formData);

      toast.success('Interview updated successfully!');

      setEditingInterview(null);

      await fetchData();
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Failed to update interview'
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Update interview status
  const handleStatusChange = async (id, status) => {
    try {
      await updateInterview(id, { status });

      setInterviews((prev) =>
        prev.map((interview) =>
          interview._id === id
            ? { ...interview, status }
            : interview
        )
      );

      toast.success('Interview status updated!');
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Failed to update status'
      );
    }
  };

  // Delete an interview
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this interview?'
    );

    if (!confirmed) return;

    try {
      await deleteInterview(id);

      setInterviews((prev) =>
        prev.filter((interview) => interview._id !== id)
      );

      if (editingInterview?._id === id) {
        setEditingInterview(null);
      }

      toast.success('Interview deleted successfully!');
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Failed to delete interview'
      );
    }
  };

  // Format date and time
  const formatDate = (date) => {
    return new Date(date).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">

      <div className="mx-auto max-w-6xl">

        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">
            Interview Management
          </h1>

          <p className="mt-2 text-gray-500">
            Schedule, manage and track all your job interviews.
          </p>
        </div>

        {/* Upcoming Interview Alert */}
        <div className="mb-6 rounded-xl border border-blue-200 bg-blue-50 p-5">

          <h2 className="text-lg font-semibold text-blue-800">
            Upcoming Interviews
          </h2>

          <p className="mt-2 text-3xl font-bold text-blue-700">
            {upcomingInterviews.length}
          </p>

          <p className="mt-1 text-sm text-blue-600">
            Interviews scheduled for the future
          </p>

          {nextInterview && (
            <div className="mt-4 border-t border-blue-200 pt-4">

              <p className="text-sm font-semibold text-blue-800">
                Next Interview
              </p>

              <p className="mt-1 text-sm text-blue-700">
                {nextInterview.job?.position || 'Job Position'} at{' '}
                {nextInterview.job?.company || 'Company'}
              </p>

              <p className="mt-1 text-sm text-blue-600">
                {formatDate(nextInterview.scheduledAt)}
              </p>

            </div>
          )}

          {!nextInterview && (
            <p className="mt-4 border-t border-blue-200 pt-4 text-sm text-blue-600">
              No upcoming interviews. Schedule your next interview!
            </p>
          )}

        </div>

        {/* Interview Form */}
        <div className="mb-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

          <div className="mb-5">
            <h2 className="text-xl font-semibold text-gray-800">
              {editingInterview
                ? 'Edit Interview'
                : 'Schedule New Interview'}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {editingInterview
                ? 'Update your interview details below.'
                : 'Add the details of your upcoming interview.'}
            </p>
          </div>

          <InterviewForm
            jobs={jobs}
            onSubmit={editingInterview ? handleUpdate : handleCreate}
            loading={submitting}
            initialData={editingInterview}
            onCancel={() => setEditingInterview(null)}
          />

        </div>

        {/* Interview List */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">

            <div>
              <h2 className="text-xl font-semibold text-gray-800">
                Your Interviews
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                {interviews.length} interview(s) found
              </p>
            </div>

            <span className="rounded-full bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700">
              {interviews.filter(
                (item) => item.status === 'Scheduled'
              ).length}{' '}
              Scheduled
            </span>

          </div>

          {/* Loading */}
          {loading ? (
            <div className="py-12 text-center text-gray-500">
              Loading interviews...
            </div>
          ) : interviews.length === 0 ? (

            /* Empty State */
            <div className="rounded-xl border-2 border-dashed border-gray-200 py-12 text-center">

              <div className="mb-3 text-4xl">
                📅
              </div>

              <h3 className="text-lg font-semibold text-gray-700">
                No interviews scheduled yet
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Schedule your first interview using the form above.
              </p>

            </div>

          ) : (

            /* Interview Cards */
            <div className="space-y-5">

              {interviews.map((interview) => (

                <div
                  key={interview._id}
                  className="rounded-xl border border-gray-200 p-5 transition hover:shadow-md"
                >

                  {/* Card Header */}
                  <div className="flex flex-wrap items-start justify-between gap-4">

                    <div>
                      <h3 className="text-lg font-semibold text-gray-800">
                        {interview.job?.position || 'Job Position'}
                      </h3>

                      <p className="mt-1 text-sm text-gray-500">
                        {interview.job?.company || 'Company'}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                        interview.status
                      )}`}
                    >
                      {interview.status}
                    </span>

                  </div>

                  {/* Interview Details */}
                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

                    <div>
                      <p className="text-xs font-medium uppercase text-gray-400">
                        Interview Date
                      </p>

                      <p className="mt-1 text-sm font-medium text-gray-700">
                        {formatDate(interview.scheduledAt)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-medium uppercase text-gray-400">
                        Interview Type
                      </p>

                      <p className="mt-1 text-sm font-medium text-gray-700">
                        {interview.interviewType}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-medium uppercase text-gray-400">
                        Duration
                      </p>

                      <p className="mt-1 text-sm font-medium text-gray-700">
                        {interview.duration} minutes
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-medium uppercase text-gray-400">
                        Interviewer
                      </p>

                      <p className="mt-1 text-sm font-medium text-gray-700">
                        {interview.interviewer || 'Not specified'}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-medium uppercase text-gray-400">
                        Location
                      </p>

                      <p className="mt-1 text-sm font-medium text-gray-700">
                        {interview.location || 'Not specified'}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-medium uppercase text-gray-400">
                        Meeting Link
                      </p>

                      {interview.meetingLink ? (
                        <a
                          href={interview.meetingLink}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1 block break-all text-sm font-medium text-blue-600 hover:underline"
                        >
                          Join Meeting
                        </a>
                      ) : (
                        <p className="mt-1 text-sm text-gray-500">
                          Not provided
                        </p>
                      )}
                    </div>

                  </div>

                  {/* Notes */}
                  {interview.notes && (
                    <div className="mt-5 rounded-lg bg-gray-50 p-4">

                      <p className="text-xs font-semibold uppercase text-gray-400">
                        Notes
                      </p>

                      <p className="mt-2 whitespace-pre-wrap text-sm text-gray-600">
                        {interview.notes}
                      </p>

                    </div>
                  )}

                  {/* Status Update */}
                  <div className="mt-5 flex flex-wrap items-center gap-3">

                    <label className="text-sm font-medium text-gray-600">
                      Update Status:
                    </label>

                    <select
                      value={interview.status}
                      onChange={(e) =>
                        handleStatusChange(
                          interview._id,
                          e.target.value
                        )
                      }
                      className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 outline-none focus:border-blue-500"
                    >
                      {STATUS_OPTIONS.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>

                  </div>

                  {/* Actions */}
                  <div className="mt-4 flex justify-end gap-3 border-t border-gray-100 pt-3">

                    <button
                      onClick={() => {
                        setEditingInterview(interview);

                        window.scrollTo({
                          top: 0,
                          behavior: 'smooth',
                        });
                      }}
                      className="rounded-lg px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50"
                    >
                      Edit Interview
                    </button>

                    <button
                      onClick={() => handleDelete(interview._id)}
                      className="rounded-lg px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                    >
                      Delete Interview
                    </button>

                  </div>

                </div>

              ))}

            </div>

          )}

        </div>

      </div>

    </div>
  );
}
