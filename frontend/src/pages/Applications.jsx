
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getJobs, deleteJob } from '../api/jobApi';
import JobCard from '../components/JobCard';
import toast from 'react-hot-toast';

const STATUSES = ['All', 'Applied', 'Interview', 'Offer', 'Rejected'];

const JOB_TYPES = [
  'All',
  'Full-time',
  'Part-time',
  'Contract',
  'Internship',
  'Remote',
];

const WORK_MODES = ['All', 'On-site', 'Hybrid', 'Remote'];
const PRIORITIES = ['All', 'Low', 'Medium', 'High'];

const SORT_OPTIONS = [
  { label: 'Newest first', value: 'appliedDate-desc' },
  { label: 'Oldest first', value: 'appliedDate-asc' },
  { label: 'Company A–Z', value: 'company-asc' },
  { label: 'Company Z–A', value: 'company-desc' },
  { label: 'Position A–Z', value: 'position-asc' },
  { label: 'Status', value: 'status-asc' },
];

export default function Applications() {
  const [jobs, setJobs] = useState([]);

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [status, setStatus] = useState('All');
  const [jobType, setJobType] = useState('All');
  const [workMode, setWorkMode] = useState('All');
  const [priority, setPriority] = useState('All');
  const [location, setLocation] = useState('');

  const [sort, setSort] = useState('appliedDate-desc');

  const [page, setPage] = useState(1);
  const limit = 10;

  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
    hasNextPage: false,
    hasPrevPage: false,
  });

  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const [sortBy, sortOrder] = sort.split('-');

  // Debounce search input.
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  // Fetch applications.
  useEffect(() => {
    let active = true;

    const fetchApplications = async () => {
      try {
        setLoading(true);

        const params = {
          search: debouncedSearch,
          page,
          limit,
          sortBy,
          sortOrder,
        };

        if (status !== 'All') params.status = status;
        if (jobType !== 'All') params.jobType = jobType;
        if (workMode !== 'All') params.workMode = workMode;
        if (priority !== 'All') params.priority = priority;
        if (location.trim()) params.location = location.trim();

        const response = await getJobs(params);

        if (!active) return;

        setJobs(response.data.jobs || []);

        setPagination(
          response.data.pagination || {
            total: response.data.jobs?.length || 0,
            page: 1,
            limit,
            totalPages: 1,
            hasNextPage: false,
            hasPrevPage: false,
          }
        );
      } catch (error) {
        if (!active) return;

        console.error('Fetch applications error:', error);

        setJobs([]);

        toast.error(
          error.response?.data?.message ||
            'Unable to load applications.'
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchApplications();

    return () => {
      active = false;
    };
  }, [
    debouncedSearch,
    status,
    jobType,
    workMode,
    priority,
    location,
    sortBy,
    sortOrder,
    page,
    refreshKey,
  ]);

  const refreshJobs = () => {
    setRefreshKey((previous) => previous + 1);
  };

  // Delete application.
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this application?')) {
      return;
    }

    try {
      await deleteJob(id);

      toast.success('Application deleted successfully!');

      if (jobs.length === 1 && page > 1) {
        setPage((previous) => previous - 1);
      } else {
        refreshJobs();
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          'Unable to delete application.'
      );
    }
  };

  // Reset all filters.
  const resetFilters = () => {
    setSearch('');
    setDebouncedSearch('');
    setStatus('All');
    setJobType('All');
    setWorkMode('All');
    setPriority('All');
    setLocation('');
    setSort('appliedDate-desc');
    setPage(1);
  };

  const updateFilter = (setter, value) => {
    setter(value);
    setPage(1);
  };

  const selectClass =
    'w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100';

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-1 text-sm font-medium text-indigo-600">
              JOBTRACK / APPLICATIONS
            </p>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              All Applications
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage, search and organize your job applications.
            </p>
          </div>

          <div className="rounded-2xl border border-indigo-100 bg-white px-5 py-3 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Total Applications
            </p>

            <p className="mt-1 text-2xl font-bold text-indigo-600">
              {pagination.total}
            </p>
          </div>
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

          {/* SEARCH */}
          <div className="mb-5">
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Search Applications
            </label>

            <input
              type="text"
              placeholder="Search by company or job position..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          {/* STATUS */}
          <div className="mb-5">
            <label className="mb-3 block text-sm font-semibold text-slate-700">
              Application Status
            </label>

            <div className="flex flex-wrap gap-2">
              {STATUSES.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => updateFilter(setStatus, item)}
                  className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
                    status === item
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'border border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:bg-indigo-50'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* ADVANCED FILTERS */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

            {/* JOB TYPE */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-600">
                Job Type
              </label>

              <select
                value={jobType}
                onChange={(e) => updateFilter(setJobType, e.target.value)}
                className={selectClass}
              >
                {JOB_TYPES.map((item) => (
                  <option key={item} value={item}>
                    {item === 'All' ? 'All Job Types' : item}
                  </option>
                ))}
              </select>
            </div>

            {/* WORK MODE */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-600">
                Work Mode
              </label>

              <select
                value={workMode}
                onChange={(e) => updateFilter(setWorkMode, e.target.value)}
                className={selectClass}
              >
                {WORK_MODES.map((item) => (
                  <option key={item} value={item}>
                    {item === 'All' ? 'All Work Modes' : item}
                  </option>
                ))}
              </select>
            </div>

            {/* PRIORITY */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-600">
                Priority
              </label>

              <select
                value={priority}
                onChange={(e) => updateFilter(setPriority, e.target.value)}
                className={selectClass}
              >
                {PRIORITIES.map((item) => (
                  <option key={item} value={item}>
                    {item === 'All' ? 'All Priorities' : item}
                  </option>
                ))}
              </select>
            </div>

            {/* LOCATION */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-600">
                Location
              </label>

              <input
                type="text"
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  setPage(1);
                }}
                placeholder="Search location..."
                className={selectClass}
              />
            </div>

            {/* SORT */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-600">
                Sort By
              </label>

              <select
                value={sort}
                onChange={(e) => updateFilter(setSort, e.target.value)}
                className={selectClass}
              >
                {SORT_OPTIONS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* RESET FILTERS */}
          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
            >
              Reset Filters
            </button>
          </div>
        </div>

        {/* RESULTS HEADER */}
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-800">
            Your Applications
          </h2>

          <p className="text-sm text-slate-500">
            {pagination.total} result(s)
          </p>
        </div>

        {/* APPLICATION CARDS */}
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white py-20 text-center">
            <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />

            <p className="text-sm font-medium text-slate-500">
              Loading applications...
            </p>
          </div>
        ) : jobs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-20 text-center">
            <div className="mb-4 text-5xl">📂</div>

            <h3 className="text-lg font-semibold text-slate-800">
              No applications found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Try changing your search or filters.
            </p>

            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {jobs.map((job) => (
              <div key={job._id} className="flex flex-col">
                <JobCard
                  job={job}
                  onDelete={handleDelete}
                  onStatusChange={refreshJobs}
                />

                <Link
                  to={`/jobs/${job._id}`}
                  className="mt-3 inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-white px-4 py-2.5 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-50"
                >
                  View Details
                  <span>→</span>
                </Link>
              </div>
            ))}
          </div>
        )}

        {/* PAGINATION */}
        {!loading && pagination.totalPages > 1 && (
          <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row">

            <p className="text-sm text-slate-500">
              Page{' '}
              <span className="font-semibold text-slate-800">
                {page}
              </span>
              {' '}of{' '}
              <span className="font-semibold text-slate-800">
                {pagination.totalPages}
              </span>
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((previous) => Math.max(1, previous - 1))}
                disabled={!pagination.hasPrevPage}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                ← Previous
              </button>

              <button
                type="button"
                onClick={() => setPage((previous) => previous + 1)}
                disabled={!pagination.hasNextPage}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next →
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
