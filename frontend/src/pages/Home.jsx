import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { JobCard, Spinner } from '../components/common';
import { useJobs } from '../hooks/useJobs';

const CATEGORIES = [
  'Technology', 'Marketing', 'Finance', 'Healthcare', 'Design',
  'Sales', 'Education', 'Engineering', 'HR', 'Operations',
];

const STATS = [
  { label: 'Jobs Posted',   value: '12,400+' },
  { label: 'Companies',     value: '3,200+'  },
  { label: 'Job Seekers',   value: '89,000+' },
  { label: 'Hired Monthly', value: '1,800+'  },
];

const Home = () => {
  const navigate = useNavigate();
  const [search, setSearch]     = useState('');
  const [location, setLocation] = useState('');
  const { jobs, loading }       = useJobs({ limit: 6, sort: '-createdAt' });

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search)   params.set('keyword', search);
    if (location) params.set('location', location);
    navigate(`/jobs?${params.toString()}`);
  };

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white">
        <div className="max-w-5xl mx-auto px-4 py-20 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-4 leading-tight">
            Find Your Dream Job<br />
            <span className="text-blue-200">Across All Industries</span>
          </h1>
          <p className="text-blue-100 text-lg mb-10 max-w-2xl mx-auto">
            Connecting top talent with leading companies. Search thousands of job listings and apply in seconds.
          </p>

          {/* Search bar */}
          <form onSubmit={handleSearch} className="bg-white rounded-2xl p-2 flex flex-col sm:flex-row gap-2 max-w-3xl mx-auto shadow-xl">
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Job title, keyword, or company..."
              className="flex-1 px-4 py-3 text-gray-800 rounded-xl outline-none text-sm placeholder-gray-400"
            />
            <div className="w-px bg-gray-200 hidden sm:block self-stretch my-1"/>
            <input
              value={location}
              onChange={e => setLocation(e.target.value)}
              placeholder="Location (city, state)"
              className="flex-1 px-4 py-3 text-gray-800 rounded-xl outline-none text-sm placeholder-gray-400"
            />
            <button type="submit" className="bg-blue-600 text-white px-8 py-3 rounded-xl font-medium hover:bg-blue-700 transition-colors whitespace-nowrap">
              Search Jobs
            </button>
          </form>

          <p className="text-blue-200 text-sm mt-4">
            Popular: <span className="gap-2 inline-flex flex-wrap justify-center">
              {['React Developer', 'Data Analyst', 'Product Manager', 'UI Designer'].map(t => (
                <button key={t} onClick={() => navigate(`/jobs?keyword=${t}`)}
                  className="underline underline-offset-2 hover:text-white transition-colors">{t}</button>
              ))}
            </span>
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-4 py-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {STATS.map(s => (
            <div key={s.label}>
              <p className="text-3xl font-bold text-blue-600">{s.value}</p>
              <p className="text-sm text-gray-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-5xl mx-auto px-4 py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Browse by Category</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => navigate(`/jobs?category=${cat}`)}
              className="bg-white border border-gray-200 rounded-xl py-3 px-4 text-sm font-medium text-gray-700 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50 transition-all"
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Latest Jobs */}
      <section className="max-w-5xl mx-auto px-4 pb-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Latest Jobs</h2>
          <Link to="/jobs" className="text-sm text-blue-600 hover:underline">View all →</Link>
        </div>
        {loading ? <Spinner /> : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {jobs.map(job => <JobCard key={job._id} job={job} />)}
          </div>
        )}
      </section>

      {/* CTA */}
      <section className="bg-blue-600 text-white text-center py-16 px-4">
        <h2 className="text-3xl font-bold mb-3">Hiring? Post a Job Today</h2>
        <p className="text-blue-100 mb-6 max-w-md mx-auto">Reach thousands of qualified candidates. Create your company profile and start hiring.</p>
        <Link to="/register" className="bg-white text-blue-600 font-semibold px-8 py-3 rounded-xl hover:bg-blue-50 transition-colors inline-block">
          Get Started for Free
        </Link>
      </section>
    </div>
  );
};

export default Home;
