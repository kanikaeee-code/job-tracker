
import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getJob, updateJob } from '../api/jobApi';
import JobForm from '../components/JobForm';
import toast from 'react-hot-toast';

export default function EditJob() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        setFetching(true);

        const res = await getJob(id);
        setJob(res.data.job);
      } catch (err) {
        toast.error(
          err.response?.data?.message || 'Failed to load application'
        );
      } finally {
        setFetching(false);
      }
    };

    fetchJob();
  }, [id]);

  const handleSubmit = async (data) => {
    setLoading(true);

    try {
      await updateJob(id, data);

      toast.success('Application updated successfully!');
      navigate('/applications');
    } catch (err) {
      toast.error(
        err.response?.data?.message || 'Failed to update application'
      );
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto mb-3 h-9 w-9 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
          <p className="text-sm text-gray-500">
            Loading application details...
          </p>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center bg-slate-50 px-4">
        <h2 className="text-xl font-semibold text-gray-800">
          Application not found
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          This application may have been deleted or is unavailable.
        </p>

        <Link
          to="/applications"
          className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
        >
          Back to Applications
        </Link>
      </div>
    );
  }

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

        {/* Heading */}
        <div className="mb-7">
          <div className="mb-2 inline-flex rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-600">
            JOB MANAGEMENT
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            Edit Application
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Update your job details and keep your application records current.
          </p>
        </div>

        {/* Form */}
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

          <div className="border-b border-gray-100 bg-gradient-to-r from-indigo-50 to-purple-50 px-6 py-5 sm:px-8">
            <h2 className="text-lg font-semibold text-gray-900">
              {job.position}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {job.company}
            </p>
          </div>

          <div className="p-6 sm:p-8">
            <JobForm
              initialData={job}
              onSubmit={handleSubmit}
              loading={loading}
            />
          </div>

        </div>

      </div>
    </div>
  );
}
