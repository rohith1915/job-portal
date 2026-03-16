import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { JobCard, Spinner, EmptyState } from '../components/common';
import api from '../utils/api';
import toast from 'react-hot-toast';

const JOB_TYPES   = ['full-time', 'part-time', 'contract', 'internship', 'freelance'];
const EXPERIENCE  = ['entry', 'mid', 'senior', 'lead', 'any'];
const CATEGORIES  = ['Technology', 'Marketing', 'Finance', 'Healthcare', 'Design', 'Sales', 'Education', 'Engineering', 'HR', 'Operations'];

const Jobs = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [jobs, setJobs]         = useState([]);
  const [total, setTotal]       = useState(0);
  const [pages, setPages]       = useState(0);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');
  const [page, setPage]         = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    keyword:    searchParams.get('keyword')  || '',
    location:   searchParams.get('location') || '',
    category:   searchParams.get('category') || '',
    jobType:    '',
    experience: '',
    remote:     false,
  });

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      setError('');
      try {
        const params = { ...filters, page, limit: 12 };
        Object.keys(params).forEach(k => !params[k] && delete params[k]);
        const { data } = await api.get('/jobs', { params });
        setJobs(data.jobs);
        setTotal(data.total);
        setPages(data.totalPages);
      } catch (e) {
        console.error(e);
        const msg = e.code === 'ERR_NETWORK'
          ? 'Cannot connect to server. Make sure the backend is running on port 5000.'
          : e.response?.data?.message || 'Failed to load jobs. Please try again.';
        setError(msg);
        toast.error(msg);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [filters, page]);

  const updateFilter = (key, val) => {
    setFilters(f => ({ ...f, [key]: val }));
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({ keyword: '', location: '', category: '', jobType: '', experience: '', remote: false });
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Search bar */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6 flex flex-col sm:flex-row gap-3">
        <input
          value={filters.keyword}
          onChange={e => updateFilter('keyword', e.target.value)}
          placeholder="Job title, keywords, skills..."
          className="flex-1 border border-gray-200 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-blue-400"
        />
        <input
          value={filters.location}
          onChange={e => updateFilter('location', e.target.value)}
          placeholder="Location"
          className="sm:w-48 border border-gray-200 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-blue-400"
        />
        <button onClick={() => setShowFilters(!showFilters)}
          className="text-sm border border-gray-200 px-4 py-2.5 rounded-lg text-gray-600 hover:bg-gray-50 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z"/>
          </svg>
          Filters
        </button>
      </div>

      {/* Expanded filters */}
      {showFilters && (
        <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6 grid sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1.5 block">Category</label>
            <select value={filters.category} onChange={e => updateFilter('category', e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400">
              <option value="">All Categories</option>
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1.5 block">Job Type</label>
            <select value={filters.jobType} onChange={e => updateFilter('jobType', e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400">
              <option value="">All Types</option>
              {JOB_TYPES.map(t => <option key={t} className="capitalize">{t}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1.5 block">Experience</label>
            <select value={filters.experience} onChange={e => updateFilter('experience', e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400">
              <option value="">Any Level</option>
              {EXPERIENCE.map(e => <option key={e} className="capitalize">{e}</option>)}
            </select>
          </div>
          <div className="flex flex-col justify-between">
            <label className="flex items-center gap-2 cursor-pointer mt-5">
              <input type="checkbox" checked={filters.remote} onChange={e => updateFilter('remote', e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 text-blue-600"/>
              <span className="text-sm text-gray-700">Remote only</span>
            </label>
            <button onClick={clearFilters} className="text-sm text-blue-600 hover:underline text-left mt-2">
              Clear all filters
            </button>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-gray-600">
          {loading ? 'Searching...' : <><span className="font-semibold text-gray-900">{total}</span> jobs found</>}
        </p>
        <select className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 outline-none text-gray-600">
          <option>Most Recent</option>
          <option>Most Relevant</option>
          <option>Salary: High to Low</option>
        </select>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-4 text-sm text-red-700 flex items-start gap-3">
          <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
          <div>
            <p className="font-medium">Connection Error</p>
            <p className="mt-0.5">{error}</p>
            <p className="mt-1 text-red-600">Make sure you ran <code className="bg-red-100 px-1 rounded">npm run dev</code> inside the <code className="bg-red-100 px-1 rounded">backend/</code> folder.</p>
          </div>
        </div>
      )}

      {loading ? <Spinner /> : jobs.length === 0 && !error ? (
        <EmptyState title="No jobs found" desc="Try adjusting your filters or search terms" />
      ) : (
        <>
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
            {jobs.map(job => <JobCard key={job._id} job={job} />)}
          </div>

          {/* Pagination */}
          {pages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setPage(p)}
                  className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                    p === page ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-blue-400'
                  }`}>
                  {p}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Jobs;
