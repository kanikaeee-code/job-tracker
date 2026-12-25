
import { useEffect, useState } from 'react';

const INTERVIEW_TYPES = [
  'Online',
  'In-person',
  'Phone',
  'Technical',
  'HR',
  'Other',
];

const getInitialForm = (data = {}) => {
      data = data || {};
  const date = data.scheduledAt ? new Date(data.scheduledAt) : null;

  const localDate = date && !Number.isNaN(date.getTime())
    ? new Date(date.getTime() - date.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16)
    : '';

  return {
    job: data.job?._id || data.job || '',
    interviewType: data.interviewType || 'Online',
    scheduledAt: localDate,
    duration: data.duration || 30,
    location: data.location || '',
    meetingLink: data.meetingLink || '',
    interviewer: data.interviewer || '',
    notes: data.notes || '',
  };
};

export default function InterviewForm({
  jobs = [],
  onSubmit,
  loading = false,
  initialData = null,
  onCancel,
}) {
  const [form, setForm] = useState(() => getInitialForm(initialData));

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

    if (!form.job || !form.scheduledAt) return;

    onSubmit({
      ...form,
      duration: Number(form.duration),
    });
  };

  const inputStyle =
    'w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100';

  const labelStyle =
    'mb-1.5 block text-sm font-medium text-gray-700';

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className={labelStyle}>Select Job *</label>
        <select
          name="job"
          value={form.job}
          onChange={handleChange}
          className={inputStyle}
          required
        >
          <option value="">Choose a job application</option>

          {jobs.map((job) => (
            <option key={job._id} value={job._id}>
              {job.position} - {job.company}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className={labelStyle}>Interview Type *</label>
        <select
          name="interviewType"
          value={form.interviewType}
          onChange={handleChange}
          className={inputStyle}
          required
        >
          {INTERVIEW_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={labelStyle}>Date & Time *</label>
          <input
            type="datetime-local"
            name="scheduledAt"
            value={form.scheduledAt}
            onChange={handleChange}
            className={inputStyle}
            required
          />
        </div>

        <div>
          <label className={labelStyle}>Duration (minutes)</label>
          <input
            type="number"
            name="duration"
            min="1"
            value={form.duration}
            onChange={handleChange}
            className={inputStyle}
          />
        </div>
      </div>

      <div>
        <label className={labelStyle}>Location</label>
        <input
          name="location"
          value={form.location}
          onChange={handleChange}
          placeholder="Interview location"
          className={inputStyle}
        />
      </div>

      <div>
        <label className={labelStyle}>Meeting Link</label>
        <input
          type="url"
          name="meetingLink"
          value={form.meetingLink}
          onChange={handleChange}
          placeholder="https://meet.google.com/..."
          className={inputStyle}
        />
      </div>

      <div>
        <label className={labelStyle}>Interviewer Name</label>
        <input
          name="interviewer"
          value={form.interviewer}
          onChange={handleChange}
          placeholder="Interviewer name"
          className={inputStyle}
        />
      </div>

      <div>
        <label className={labelStyle}>Preparation Notes</label>
        <textarea
          name="notes"
          value={form.notes}
          onChange={handleChange}
          rows="4"
          placeholder="Enter interview preparation notes..."
          className={inputStyle}
        />
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={loading || jobs.length === 0}
          className="flex-1 rounded-lg bg-blue-600 px-5 py-3 font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
        >
          {loading
            ? 'Saving...'
            : initialData
              ? 'Update Interview'
              : 'Schedule Interview'}
        </button>

        {initialData && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-gray-300 px-5 py-3 text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
