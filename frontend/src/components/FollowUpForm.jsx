
import { useEffect, useState } from 'react';

const FOLLOW_UP_TYPES = [
  'Application Status',
  'Recruiter Contact',
  'Interview Follow-up',
  'Thank You Email',
  'Other',
];

const getInitialForm = (data = {}) => {
  data = data || {};

  const date = data.followUpDate
    ? new Date(data.followUpDate)
    : null;

  const localDate =
    date && !Number.isNaN(date.getTime())
      ? new Date(
          date.getTime() - date.getTimezoneOffset() * 60000
        )
          .toISOString()
          .slice(0, 16)
      : '';

  return {
    job: data.job?._id || data.job || '',
    followUpType: data.followUpType || 'Application Status',
    followUpDate: localDate,
    notes: data.notes || '',
  };
};

export default function FollowUpForm({
  jobs = [],
  onSubmit,
  loading = false,
  initialData = null,
  onCancel,
}) {
  const [form, setForm] = useState(() =>
    getInitialForm(initialData)
  );

  useEffect(() => {
    setForm(getInitialForm(initialData));
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    onSubmit({
      ...form,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">

      {/* Job Selection */}
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Select Job Application *
        </label>

        <select
          name="job"
          value={form.job}
          onChange={handleChange}
          required
          disabled={loading || jobs.length === 0}
          className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
        >
          <option value="">Select a job application</option>

          {jobs.map((job) => (
            <option key={job._id} value={job._id}>
              {job.position} - {job.company}
            </option>
          ))}
        </select>

        {jobs.length === 0 && (
          <p className="mt-1 text-sm text-red-500">
            Add a job application before creating a follow-up.
          </p>
        )}
      </div>

      {/* Follow-up Type */}
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Follow-up Type *
        </label>

        <select
          name="followUpType"
          value={form.followUpType}
          onChange={handleChange}
          required
          disabled={loading}
          className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
        >
          {FOLLOW_UP_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      {/* Follow-up Date */}
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Follow-up Date and Time *
        </label>

        <input
          type="datetime-local"
          name="followUpDate"
          value={form.followUpDate}
          onChange={handleChange}
          required
          disabled={loading}
          className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
        />
      </div>

      {/* Notes */}
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Notes
        </label>

        <textarea
          name="notes"
          value={form.notes}
          onChange={handleChange}
          rows="4"
          maxLength="1000"
          disabled={loading}
          placeholder="Add follow-up details or reminders..."
          className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
        />
      </div>

      {/* Buttons */}
      <div className="flex flex-wrap gap-3">

        <button
          type="submit"
          disabled={loading || jobs.length === 0}
          className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading
            ? 'Saving...'
            : initialData
              ? 'Update Follow-up'
              : 'Create Follow-up'}
        </button>

        {initialData && (
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded-lg border border-gray-300 px-6 py-3 font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
        )}

      </div>

    </form>
  );
}
