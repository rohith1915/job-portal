import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMyApplications } from '../hooks/useJobs';
import { StatusBadge, Spinner, EmptyState } from '../components/common';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';

const STATUS_STEPS = ['applied', 'reviewing', 'shortlisted', 'interview', 'offered'];

const ApplicationCard = ({ app, onWithdraw }) => {
  const [expanded, setExpanded] = useState(false);
  const stepIdx = STATUS_STEPS.indexOf(app.status);

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="p-5 cursor-pointer" onClick={() => setExpanded(!expanded)}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center font-bold text-sm flex-shrink-0">
              {app.job?.company?.name?.charAt(0) || 'C'}
            </div>
            <div className="min-w-0">
              <Link to={`/jobs/${app.job?._id}`} onClick={e => e.stopPropagation()}
                className="font-semibold text-gray-900 hover:text-blue-600 block truncate">
                {app.job?.title}
              </Link>
              <p className="text-sm text-gray-500">{app.job?.company?.name} · {app.job?.location}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <StatusBadge status={app.status} />
            <svg className={`w-4 h-4 text-gray-400 transition-transform ${expanded ? 'rotate-180' : ''}`}
              fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7"/>
            </svg>
          </div>
        </div>

        {/* Progress bar (not shown for rejected/withdrawn) */}
        {!['rejected', 'withdrawn'].includes(app.status) && (
          <div className="mt-4 flex items-center gap-1">
            {STATUS_STEPS.map((step, i) => (
              <div key={step} className="flex-1 flex items-center gap-1">
                <div className={`flex-1 h-1.5 rounded-full transition-colors ${i <= stepIdx ? 'bg-blue-500' : 'bg-gray-200'}`} />
              </div>
            ))}
          </div>
        )}

        <p className="text-xs text-gray-400 mt-2">
          Applied {formatDistanceToNow(new Date(app.createdAt), { addSuffix: true })}
        </p>
      </div>

      {expanded && (
        <div className="border-t border-gray-100 px-5 py-4 bg-gray-50">
          {app.coverLetter && (
            <div className="mb-4">
              <p className="text-xs font-medium text-gray-500 mb-1">Cover Letter</p>
              <p className="text-sm text-gray-700 bg-white rounded-lg p-3 border border-gray-200 leading-6">
                {app.coverLetter}
              </p>
            </div>
          )}

          {/* Timeline */}
          <div className="mb-4">
            <p className="text-xs font-medium text-gray-500 mb-2">Timeline</p>
            <div className="space-y-2">
              {app.timeline?.map((t, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-blue-400 mt-1.5 flex-shrink-0"/>
                  <div>
                    <p className="text-sm text-gray-700 capitalize font-medium">{t.status}</p>
                    {t.message && <p className="text-xs text-gray-500">{t.message}</p>}
                    <p className="text-xs text-gray-400">{formatDistanceToNow(new Date(t.updatedAt), { addSuffix: true })}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {app.status !== 'withdrawn' && app.status !== 'rejected' && app.status !== 'offered' && (
            <button onClick={() => onWithdraw(app._id)}
              className="text-xs text-red-500 hover:text-red-700 transition-colors">
              Withdraw Application
            </button>
          )}
        </div>
      )}
    </div>
  );
};

const SeekerDashboard = () => {
  const { user } = useAuth();
  const { applications, loading, refetch } = useMyApplications();

  const handleWithdraw = async (id) => {
    if (!window.confirm('Withdraw this application?')) return;
    try {
      await api.put(`/applications/${id}/withdraw`);
      toast.success('Application withdrawn');
      refetch();
    } catch {
      toast.error('Failed to withdraw');
    }
  };

  const byStatus = (status) => applications.filter(a => a.status === status);
  const stats = [
    { label: 'Applied',     count: applications.length,          color: 'blue'   },
    { label: 'In Review',   count: byStatus('reviewing').length + byStatus('shortlisted').length, color: 'yellow' },
    { label: 'Interviews',  count: byStatus('interview').length,  color: 'orange' },
    { label: 'Offers',      count: byStatus('offered').length,    color: 'green'  },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">My Dashboard</h1>
        <p className="text-gray-500 mt-1">Welcome back, {user?.name}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {stats.map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-4 text-center">
            <p className={`text-3xl font-bold text-${s.color}-600`}>{s.count}</p>
            <p className="text-sm text-gray-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Applications list */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-gray-900">All Applications ({applications.length})</h2>
        <Link to="/jobs" className="text-sm text-blue-600 hover:underline">Browse more jobs →</Link>
      </div>

      {loading ? <Spinner /> : applications.length === 0 ? (
        <EmptyState
          title="No applications yet"
          desc="Start applying to jobs to track your progress here"
          action={<Link to="/jobs" className="bg-blue-600 text-white px-6 py-2 rounded-xl text-sm font-medium hover:bg-blue-700">Browse Jobs</Link>}
        />
      ) : (
        <div className="space-y-3">
          {applications.map(app => (
            <ApplicationCard key={app._id} app={app} onWithdraw={handleWithdraw} />
          ))}
        </div>
      )}
    </div>
  );
};

export default SeekerDashboard;
