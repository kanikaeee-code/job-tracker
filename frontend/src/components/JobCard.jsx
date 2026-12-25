
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import StatusBadge from './StatusBadge';
import { updateJob } from '../api/jobApi';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = ['Applied', 'Interview', 'Offer', 'Rejected'];

const statusColors = {
  Applied: 'border-blue-200 focus:ring-blue-400',
  Interview: 'border-amber-200 focus:ring-amber-400',
  Offer: 'border-green-200 focus:ring-green-400',
  Rejected: 'border-red-200 focus:ring-red-400',
};

const priorityColors = {
  Low: 'bg-gray-100 text-gray-600',
  Medium: 'bg-amber-50 text-amber-700',
  High: 'bg-red-50 text-red-600',
};

const formatDate = (date) => {
  if (!date) return 'Not specified';

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return 'Not specified';

  return parsedDate.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export default function JobCard({ job, onDelete, onStatusChange }) {
  const [updating, setUpdating] = useState(false);
  const [status, setStatus] = useState(job.status);

  useEffect(() => {
    setStatus(job.status);
  }, [job.status]);

  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;
    const previousStatus = status;

    setStatus(newStatus);
    setUpdating(true);

    try {
      const res = await updateJob(job._id, { status: newStatus });

      toast.success(`Status changed to ${newStatus}`);
      onStatusChange?.(res.data.job);
    } catch (err) {
      setStatus(previousStatus);

      toast.error(
        err.response?.data?.message || 'Could not update status'
      );
    } finally {
      setUpdating(false);
    }
  };

  const isDeadlineNear = () => {
    if (!job.deadline) return false;

    const deadline = new Date(job.deadline);
    const today = new Date();

    today.setHours(0, 0, 0, 0);
    deadline.setHours(0, 0, 0, 0);

    const difference = Math.ceil(
      (deadline - today) / (1000 * 60 * 60 * 24)
    );

    return difference >= 0 && difference <= 7;
  };

  return (
    <div className="group rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md">

      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">

          <div className="mb-1 flex items-center gap-2">
            <h3 className="truncate text-base font-bold text-gray-900">
              {job.position}
            </h3>
          </div>

          <p className="truncate text-sm font-medium text-indigo-600">
            {job.company}
          </p>

          {job.location && (
            <p className="mt-2 text-xs text-gray-500">
              📍 {job.location}
            </p>
          )}
        </div>

        <StatusBadge status={status} />
      </div>

      {/* Priority and job type */}
      <div className="mt-4 flex flex-wrap items-center gap-2">

        {job.priority && (
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
              priorityColors[job.priority] || priorityColors.Medium
            }`}
          >
            {job.priority} Priority
          </span>
        )}

        {job.jobType && (
          <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-600">
            {job.jobType}
          </span>
        )}

        {job.workMode && (
          <span className="rounded-full bg-purple-50 px-2.5 py-1 text-xs font-medium text-purple-600">
            {job.workMode}
          </span>
        )}
      </div>

      {/* Additional details */}
      <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3">

        <div>
          <p className="text-xs text-gray-400">Salary / CTC</p>
          <p className="mt-1 truncate text-sm font-semibold text-gray-800">
            {job.salary
              ? `${job.salaryCurrency || 'INR'} ${job.salary}`
              : 'Not specified'}
          </p>
        </div>

        <div>
          <p className="text-xs text-gray-400">Experience</p>
          <p className="mt-1 truncate text-sm font-semibold text-gray-800">
            {job.experienceLevel || 'Not specified'}
          </p>
        </div>

        <div>
          <p className="text-xs text-gray-400">Applied Date</p>
          <p className="mt-1 text-sm font-semibold text-gray-800">
            {formatDate(job.appliedDate)}
          </p>
        </div>

        <div>
          <p className="text-xs text-gray-400">Application Deadline</p>
          <p
            className={`mt-1 text-sm font-semibold ${
              isDeadlineNear() ? 'text-red-600' : 'text-gray-800'
            }`}
          >
            {formatDate(job.deadline)}
          </p>

          {isDeadlineNear() && (
            <p className="mt-0.5 text-xs text-red-500">
              Deadline approaching!
            </p>
          )}
        </div>
      </div>

      {/* Status update */}
      <div className="mt-4">
        <label className="mb-1.5 block text-xs font-semibold text-gray-500">
          Update Application Status
        </label>

        <select
          value={status}
          onChange={handleStatusChange}
          disabled={updating}
          className={`w-full rounded-lg border bg-white px-3 py-2 text-sm font-medium text-gray-700 outline-none transition focus:ring-2 ${
            statusColors[status] || 'border-gray-200'
          } ${updating ? 'cursor-not-allowed opacity-50' : ''}`}
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>

      {/* Actions */}
      <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">

        <div className="flex items-center gap-2">
          {job.jobUrl && (
            <a
              href={job.jobUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium text-indigo-600 transition hover:text-indigo-800"
            >
              View Job ↗
            </a>
          )}
        </div>

        <div className="flex gap-2">
          <Link
            to={`/edit/${job._id}`}
            className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-100"
          >
            Edit
          </Link>

          <button
            type="button"
            onClick={() => onDelete(job._id)}
            className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100"
          >
            Delete
          </button>
        </div>
      </div>

    </div>
  );
}
