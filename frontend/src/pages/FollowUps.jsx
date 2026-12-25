
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

import FollowUpForm from '../components/FollowUpForm';

import {
  getFollowUps,
  createFollowUp,
  updateFollowUp,
  deleteFollowUp,
} from '../api/followUpApi';

import { getJobs } from '../api/jobApi';

const STATUS_OPTIONS = ['Pending', 'Completed'];

const getStatusStyle = (status, isOverdue) => {
  if (isOverdue) {
    return 'bg-red-100 text-red-700';
  }

  return status === 'Completed'
    ? 'bg-green-100 text-green-700'
    : 'bg-yellow-100 text-yellow-700';
};

export default function FollowUps() {
  const [followUps, setFollowUps] = useState([]);
  const [jobs, setJobs] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [editingFollowUp, setEditingFollowUp] = useState(null);
  const [filter, setFilter] = useState('All');

  // Fetch follow-ups and jobs
  const fetchData = async () => {
    try {
      setLoading(true);

      const [followUpRes, jobRes] = await Promise.all([
        getFollowUps(),
        getJobs({ page: 1, limit: 100 }),
      ]);

      setFollowUps(followUpRes.data.followUps || []);
      setJobs(jobRes.data.jobs || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          'Failed to load follow-ups'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Create follow-up
  const handleCreate = async (formData) => {
    try {
      setSubmitting(true);

      await createFollowUp(formData);

      toast.success('Follow-up created successfully!');

      await fetchData();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          'Failed to create follow-up'
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Update follow-up
  const handleUpdate = async (formData) => {
    try {
      setSubmitting(true);

      await updateFollowUp(editingFollowUp._id, formData);

      toast.success('Follow-up updated successfully!');

      setEditingFollowUp(null);

      await fetchData();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          'Failed to update follow-up'
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Update status
  const handleStatusChange = async (id, status) => {
    try {
      await updateFollowUp(id, { status });

      setFollowUps((prev) =>
        prev.map((item) =>
          item._id === id
            ? {
                ...item,
                status,
                completedAt:
                  status === 'Completed'
                    ? new Date().toISOString()
                    : null,
                isOverdue:
                  status === 'Pending' &&
                  new Date(item.followUpDate) < new Date(),
              }
            : item
        )
      );

      toast.success('Follow-up status updated!');
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          'Failed to update status'
      );
    }
  };

  // Delete follow-up
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this follow-up?'
    );

    if (!confirmed) return;

    try {
      await deleteFollowUp(id);

      setFollowUps((prev) =>
        prev.filter((item) => item._id !== id)
      );

      if (editingFollowUp?._id === id) {
        setEditingFollowUp(null);
      }

      toast.success('Follow-up deleted successfully!');
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          'Failed to delete follow-up'
      );
    }
  };

  // Format date
  const formatDate = (date) => {
    return new Date(date).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  };

  // Calculate summary
  const now = new Date();

  const pendingCount = followUps.filter(
    (item) => item.status === 'Pending'
  ).length;

  const completedCount = followUps.filter(
    (item) => item.status === 'Completed'
  ).length;

  const overdueCount = followUps.filter(
    (item) =>
      item.status === 'Pending' &&
      new Date(item.followUpDate) < now
  ).length;

  // Apply filters
  const filteredFollowUps = followUps.filter((item) => {
    const isOverdue =
      item.status === 'Pending' &&
      new Date(item.followUpDate) < now;

    if (filter === 'Pending') {
      return item.status === 'Pending' && !isOverdue;
    }

    if (filter === 'Completed') {
      return item.status === 'Completed';
    }

    if (filter === 'Overdue') {
      return isOverdue;
    }

    return true;
  });

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">

      <div className="mx-auto max-w-6xl">

        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">
            Follow-up Management
          </h1>

          <p className="mt-2 text-gray-500">
            Track your job applications and never miss an important follow-up.
          </p>
        </div>

        {/* Summary Cards */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">

          <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-5">
            <p className="text-sm font-medium text-yellow-700">
              Pending Follow-ups
            </p>

            <p className="mt-2 text-3xl font-bold text-yellow-800">
              {pendingCount}
            </p>
          </div>

          <div className="rounded-xl border border-green-200 bg-green-50 p-5">
            <p className="text-sm font-medium text-green-700">
              Completed Follow-ups
            </p>

            <p className="mt-2 text-3xl font-bold text-green-800">
              {completedCount}
            </p>
          </div>

          <div className="rounded-xl border border-red-200 bg-red-50 p-5">
            <p className="text-sm font-medium text-red-700">
              Overdue Follow-ups
            </p>

            <p className="mt-2 text-3xl font-bold text-red-800">
              {overdueCount}
            </p>
          </div>

        </div>

        {/* Follow-up Form */}
        <div className="mb-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

          <div className="mb-5">
            <h2 className="text-xl font-semibold text-gray-800">
              {editingFollowUp
                ? 'Edit Follow-up'
                : 'Create New Follow-up'}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {editingFollowUp
                ? 'Update your follow-up details.'
                : 'Create a reminder for one of your job applications.'}
            </p>
          </div>

          <FollowUpForm
            jobs={jobs}
            onSubmit={
              editingFollowUp ? handleUpdate : handleCreate
            }
            loading={submitting}
            initialData={editingFollowUp}
            onCancel={() => setEditingFollowUp(null)}
          />

        </div>

        {/* Follow-up List */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

            <div>
              <h2 className="text-xl font-semibold text-gray-800">
                Your Follow-ups
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                {filteredFollowUps.length} follow-up(s) found
              </p>
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm outline-none focus:border-blue-500"
            >
              <option value="All">All Follow-ups</option>
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>
              <option value="Overdue">Overdue</option>
            </select>

          </div>

          {/* Loading */}
          {loading ? (
            <div className="py-12 text-center text-gray-500">
              Loading follow-ups...
            </div>
          ) : filteredFollowUps.length === 0 ? (

            /* Empty State */
            <div className="rounded-xl border-2 border-dashed border-gray-200 py-12 text-center">

              <div className="mb-3 text-4xl">
                📌
              </div>

              <h3 className="text-lg font-semibold text-gray-700">
                No follow-ups found
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Create a follow-up reminder using the form above.
              </p>

            </div>

          ) : (

            /* Follow-up Cards */
            <div className="space-y-5">

              {filteredFollowUps.map((item) => {

                const isOverdue =
                  item.status === 'Pending' &&
                  new Date(item.followUpDate) < now;

                return (
                  <div
                    key={item._id}
                    className="rounded-xl border border-gray-200 p-5 transition hover:shadow-md"
                  >

                    {/* Card Header */}
                    <div className="flex flex-wrap items-start justify-between gap-4">

                      <div>
                        <h3 className="text-lg font-semibold text-gray-800">
                          {item.job?.position || 'Job Position'}
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                          {item.job?.company || 'Company'}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                          item.status,
                          isOverdue
                        )}`}
                      >
                        {isOverdue ? 'Overdue' : item.status}
                      </span>

                    </div>

                    {/* Details */}
                    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">

                      <div>
                        <p className="text-xs font-medium uppercase text-gray-400">
                          Follow-up Type
                        </p>

                        <p className="mt-1 text-sm font-medium text-gray-700">
                          {item.followUpType}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs font-medium uppercase text-gray-400">
                          Follow-up Date
                        </p>

                        <p className="mt-1 text-sm font-medium text-gray-700">
                          {formatDate(item.followUpDate)}
                        </p>
                      </div>

                    </div>

                    {/* Notes */}
                    {item.notes && (
                      <div className="mt-5 rounded-lg bg-gray-50 p-4">

                        <p className="text-xs font-semibold uppercase text-gray-400">
                          Notes
                        </p>

                        <p className="mt-2 whitespace-pre-wrap text-sm text-gray-600">
                          {item.notes}
                        </p>

                      </div>
                    )}

                    {/* Status Update */}
                    <div className="mt-5 flex flex-wrap items-center gap-3">

                      <label className="text-sm font-medium text-gray-600">
                        Update Status:
                      </label>

                      <select
                        value={item.status}
                        onChange={(e) =>
                          handleStatusChange(
                            item._id,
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
                          setEditingFollowUp(item);

                          window.scrollTo({
                            top: 0,
                            behavior: 'smooth',
                          });
                        }}
                        className="rounded-lg px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(item._id)}
                        className="rounded-lg px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                      >
                        Delete
                      </button>

                    </div>

                  </div>
                );
              })}

            </div>

          )}

        </div>

      </div>

    </div>
  );
}
