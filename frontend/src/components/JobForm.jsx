
import { useState } from 'react';

const STATUS_OPTIONS = ['Applied', 'Interview', 'Offer', 'Rejected'];

const TYPE_OPTIONS = [
  'Full-time',
  'Part-time',
  'Contract',
  'Internship',
  'Remote',
];

const WORK_MODE_OPTIONS = ['On-site', 'Hybrid', 'Remote'];

const EXPERIENCE_OPTIONS = [
  'Fresher',
  'Entry Level',
  'Mid Level',
  'Senior Level',
  'Experienced',
];

const SOURCE_OPTIONS = [
  'LinkedIn',
  'Naukri',
  'Company Website',
  'Referral',
  'Indeed',
  'College Placement',
  'Other',
];

const PRIORITY_OPTIONS = ['Low', 'Medium', 'High'];

const inputClass =
  'w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-800 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100';

const labelClass = 'mb-1.5 block text-sm font-medium text-gray-700';

const today = new Date().toISOString().split('T')[0];

export default function JobForm({
  initialData = {},
  onSubmit,
  loading,
}) {
  const [form, setForm] = useState({
    company: '',
    position: '',
    status: 'Applied',
    jobType: 'Full-time',
    workMode: 'On-site',
    location: '',
    experienceLevel: 'Fresher',
    salary: '',
    salaryCurrency: 'INR',
    jobUrl: '',
    applicationSource: 'Company Website',
    appliedDate: today,
    deadline: '',
    priority: 'Medium',
    contactPerson: '',
    contactEmail: '',
    jobDescription: '',
    notes: '',
    ...initialData,
    appliedDate: initialData.appliedDate
      ? new Date(initialData.appliedDate).toISOString().split('T')[0]
      : today,
    deadline: initialData.deadline
      ? new Date(initialData.deadline).toISOString().split('T')[0]
      : '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const cleanedData = {
      ...form,
      salary: form.salary.trim(),
      deadline: form.deadline || null,
      contactEmail: form.contactEmail.trim(),
    };

    onSubmit(cleanedData);
  };

  const renderInput = (
    label,
    name,
    placeholder,
    type = 'text',
    required = false
  ) => (
    <div>
      <label className={labelClass}>
        {label} {required && <span className="text-red-500">*</span>}
      </label>

      <input
        type={type}
        name={name}
        value={form[name] ?? ''}
        onChange={handleChange}
        placeholder={placeholder}
        required={required}
        className={inputClass}
      />
    </div>
  );

  const renderSelect = (label, name, options) => (
    <div>
      <label className={labelClass}>{label}</label>

      <select
        name={name}
        value={form[name] ?? ''}
        onChange={handleChange}
        className={inputClass}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );

  const renderTextarea = (label, name, placeholder, rows = 3) => (
    <div>
      <label className={labelClass}>{label}</label>

      <textarea
        name={name}
        value={form[name] ?? ''}
        onChange={handleChange}
        placeholder={placeholder}
        rows={rows}
        className={`${inputClass} resize-y`}
      />
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-7">

      {/* BASIC JOB DETAILS */}
      <section className="space-y-4">
        <div className="border-b border-gray-100 pb-3">
          <h3 className="text-base font-semibold text-gray-900">
            Basic Information
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Enter the company and position details.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {renderInput('Company Name', 'company', 'e.g. Google', 'text', true)}
          {renderInput('Job Position', 'position', 'e.g. Software Engineer', 'text', true)}
          {renderSelect('Application Status', 'status', STATUS_OPTIONS)}
          {renderSelect('Job Type', 'jobType', TYPE_OPTIONS)}
          {renderSelect('Work Mode', 'workMode', WORK_MODE_OPTIONS)}
          {renderInput('Job Location', 'location', 'e.g. Chennai, Tamil Nadu')}
          {renderSelect('Experience Level', 'experienceLevel', EXPERIENCE_OPTIONS)}
          {renderSelect('Application Source', 'applicationSource', SOURCE_OPTIONS)}
        </div>
      </section>

      {/* APPLICATION DETAILS */}
      <section className="space-y-4">
        <div className="border-b border-gray-100 pb-3">
          <h3 className="text-base font-semibold text-gray-900">
            Application Details
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Track when you applied and when the application closes.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {renderInput('Application Date', 'appliedDate', '', 'date')}
          {renderInput('Application Deadline', 'deadline', '', 'date')}
          {renderInput('Job Posting URL', 'jobUrl', 'https://company.com/careers')}
          {renderSelect('Application Priority', 'priority', PRIORITY_OPTIONS)}
        </div>
      </section>

      {/* SALARY DETAILS */}
      <section className="space-y-4">
        <div className="border-b border-gray-100 pb-3">
          <h3 className="text-base font-semibold text-gray-900">
            Salary Information
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Add the offered salary or expected salary.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {renderInput('Salary / CTC', 'salary', 'e.g. 8 LPA')}
          {renderSelect('Salary Currency', 'salaryCurrency', [
            'INR',
            'USD',
            'EUR',
            'GBP',
          ])}
        </div>
      </section>

      {/* CONTACT DETAILS */}
      <section className="space-y-4">
        <div className="border-b border-gray-100 pb-3">
          <h3 className="text-base font-semibold text-gray-900">
            Contact Information
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Optional recruiter or referral contact details.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {renderInput('Contact Person', 'contactPerson', 'e.g. HR / Recruiter name')}
          {renderInput('Contact Email', 'contactEmail', 'recruiter@company.com', 'email')}
        </div>
      </section>

      {/* DESCRIPTION AND NOTES */}
      <section className="space-y-4">
        <div className="border-b border-gray-100 pb-3">
          <h3 className="text-base font-semibold text-gray-900">
            Additional Information
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Save the job description and your personal notes.
          </p>
        </div>

        {renderTextarea(
          'Job Description',
          'jobDescription',
          'Enter job responsibilities, required skills, qualifications, etc.',
          5
        )}

        {renderTextarea(
          'Personal Notes',
          'notes',
          'Add interview preparation notes, referral details, follow-up reminders, etc.',
          4
        )}
      </section>

      {/* SUBMIT BUTTON */}
      <div className="border-t border-gray-100 pt-5">
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? 'Saving Application...' : 'Save Job Application'}
        </button>
      </div>

    </form>
  );
}
