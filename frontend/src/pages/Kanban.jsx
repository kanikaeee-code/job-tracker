
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getJobs, updateJob } from '../api/jobApi';

const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];

const STATUS_STYLES = {
  Applied: 'border-blue-400 bg-blue-50',
  Interview: 'border-yellow-400 bg-yellow-50',
  Offer: 'border-green-400 bg-green-50',
  Rejected: 'border-red-400 bg-red-50',
};

export default function Kanban() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [draggedJob, setDraggedJob] = useState(null);
  const [updating, setUpdating] = useState(false);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const response = await getJobs({ page: 1, limit: 100 });
      setJobs(response.data.jobs || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleDrop = async (newStatus) => {
    if (!draggedJob || draggedJob.status === newStatus || updating) {
      setDraggedJob(null);
      return;
    }

    try {
      setUpdating(true);

      await updateJob(draggedJob._id, { status: newStatus });

      setJobs((previousJobs) =>
        previousJobs.map((job) =>
          job._id === draggedJob._id
            ? { ...job, status: newStatus }
            : job
        )
      );

      toast.success(`Moved to ${newStatus}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to update job status');
    } finally {
      setUpdating(false);
      setDraggedJob(null);
    }
  };

  if (loading) {
    return <div className="p-8 text-center">Loading Kanban board...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Kanban Board
            </h1>
            <p className="mt-2 text-gray-500">
              Drag and drop your job applications to update their status.
            </p>
          </div>

          <div className="rounded-lg bg-white px-4 py-3 shadow-sm">
            <span className="text-sm text-gray-500">Total Applications</span>
            <p className="text-2xl font-bold text-gray-800">{jobs.length}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
          {STATUSES.map((status) => {
            const columnJobs = jobs.filter((job) => job.status === status);

            return (
              <div
                key={status}
                onDragOver={(event) => event.preventDefault()}
                onDrop={() => handleDrop(status)}
                className={`min-h-96 rounded-xl border-t-4 p-4 shadow-sm ${
                  STATUS_STYLES[status]
                }`}
              >
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-bold text-gray-800">{status}</h2>
                  <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-gray-700">
                    {columnJobs.length}
                  </span>
                </div>

                <div className="space-y-3">
                  {columnJobs.map((job) => (
                    <div
                      key={job._id}
                      draggable={!updating}
                      onDragStart={() => setDraggedJob(job)}
                      onDragEnd={() => setDraggedJob(null)}
                      className="cursor-grab rounded-lg border border-gray-200 bg-white p-4 shadow-sm active:cursor-grabbing"
                    >
                      <h3 className="font-semibold text-gray-800">
                        {job.position}
                      </h3>

                      <p className="mt-1 text-sm text-gray-600">
                        {job.company}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-2">
                        {job.jobType && (
                          <span className="rounded bg-gray-100 px-2 py-1 text-xs text-gray-600">
                            {job.jobType}
                          </span>
                        )}

                        {job.priority && (
                          <span className="rounded bg-purple-100 px-2 py-1 text-xs text-purple-700">
                            {job.priority}
                          </span>
                        )}
                      </div>

                      {job.location && (
                        <p className="mt-3 text-xs text-gray-500">
                          {job.location}
                        </p>
                      )}
                    </div>
                  ))}

                  {columnJobs.length === 0 && (
                    <div className="rounded-lg border-2 border-dashed border-gray-300 bg-white/60 p-6 text-center text-sm text-gray-500">
                      Drop jobs here
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
