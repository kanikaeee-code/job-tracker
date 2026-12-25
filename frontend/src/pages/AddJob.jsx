
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createJob } from '../api/jobApi';
import JobForm from '../components/JobForm';
import toast from 'react-hot-toast';

export default function AddJob() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (data) => {
    setLoading(true);

    try {
      await createJob(data);

      toast.success('Job application added successfully!');
      navigate('/applications');
    } catch (err) {
      toast.error(
        err.response?.data?.message || 'Failed to add job application'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">

      <div className="mx-auto max-w-4xl">

        {/* Breadcrumb */}
        <Link
          to="/applications"
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-indigo-600"
        >
          <span>←</span>
          Back to Applications
        </Link>

        {/* Page Heading */}
        <div className="mb-7">
          <div className="mb-2 inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600">
            JOB MANAGEMENT
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            Add New Application
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Keep all your job application details organized in one place.
          </p>
        </div>

        {/* Form Card */}
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

          <div className="border-b border-gray-100 bg-gradient-to-r from-indigo-50 to-purple-50 px-6 py-5 sm:px-8">
            <h2 className="text-lg font-semibold text-gray-900">
              Application Information
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Fields marked with * are required.
            </p>
          </div>

          <div className="p-6 sm:p-8">
            <JobForm
              onSubmit={handleSubmit}
              loading={loading}
            />
          </div>

        </div>

        <p className="mt-5 text-center text-xs text-gray-400">
          Your application details are securely saved to your account.
        </p>

      </div>
    </div>
  );
}
