// ─── JobCard.jsx ─────────────────────────────────────────────────────────────
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';

export const JobCard = ({ job }) => {
  const salary = job.salary?.min
    ? `₹${(job.salary.min / 100000).toFixed(0)}–${(job.salary.max / 100000).toFixed(0)} LPA`
    : 'Not disclosed';

  return (
    <Link to={`/jobs/${job._id}`} className="block bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md hover:border-blue-300 transition-all group">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          {job.company?.logo?.url ? (
            <img src={job.company.logo.url} alt={job.company.name} className="w-12 h-12 rounded-lg object-cover border border-gray-100 flex-shrink-0" />
          ) : (
            <div className="w-12 h-12 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-lg flex-shrink-0">
              {job.company?.name?.charAt(0) || 'C'}
            </div>
          )}
          <div className="min-w-0">
            <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors truncate">{job.title}</h3>
            <p className="text-sm text-gray-500">{job.company?.name} · {job.location}</p>
          </div>
        </div>
        {job.remote && (
          <span className="flex-shrink-0 text-xs bg-green-50 text-green-700 px-2 py-1 rounded-full">Remote</span>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <span className="text-xs bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full capitalize">{job.jobType}</span>
        <span className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full capitalize">{job.experience}</span>
        <span className="text-xs bg-purple-50 text-purple-700 px-2.5 py-1 rounded-full">{salary}</span>
      </div>

      {job.skills?.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {job.skills.slice(0, 4).map(s => (
            <span key={s} className="text-xs bg-gray-50 text-gray-600 border border-gray-200 px-2 py-0.5 rounded">{s}</span>
          ))}
          {job.skills.length > 4 && <span className="text-xs text-gray-400">+{job.skills.length - 4} more</span>}
        </div>
      )}

      <div className="mt-4 flex items-center justify-between text-xs text-gray-400">
        <span>{job.applicants} applicants</span>
        <span>{formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })}</span>
      </div>
    </Link>
  );
};

// ─── StatusBadge.jsx ─────────────────────────────────────────────────────────
export const StatusBadge = ({ status }) => {
  const map = {
    applied:     'bg-blue-50 text-blue-700',
    reviewing:   'bg-yellow-50 text-yellow-700',
    shortlisted: 'bg-purple-50 text-purple-700',
    interview:   'bg-orange-50 text-orange-700',
    offered:     'bg-green-50 text-green-700',
    rejected:    'bg-red-50 text-red-700',
    withdrawn:   'bg-gray-100 text-gray-500',
  };
  return (
    <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${map[status] || 'bg-gray-100 text-gray-600'}`}>
      {status}
    </span>
  );
};

// ─── Spinner ─────────────────────────────────────────────────────────────────
export const Spinner = ({ size = 'md' }) => {
  const s = { sm: 'h-5 w-5', md: 'h-8 w-8', lg: 'h-12 w-12' }[size];
  return (
    <div className="flex justify-center py-12">
      <div className={`animate-spin rounded-full border-4 border-blue-600 border-t-transparent ${s}`} />
    </div>
  );
};

// ─── Empty State ─────────────────────────────────────────────────────────────
export const EmptyState = ({ title, desc, action }) => (
  <div className="text-center py-16 px-4">
    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
      <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    </div>
    <h3 className="text-gray-900 font-semibold mb-1">{title}</h3>
    <p className="text-sm text-gray-500 mb-4">{desc}</p>
    {action}
  </div>
);
