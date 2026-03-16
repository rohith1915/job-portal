import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMyJobs, useJobApplications } from '../hooks/useJobs';
import { StatusBadge, Spinner, EmptyState } from '../components/common';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';

const STATUSES = ['reviewing', 'shortlisted', 'interview', 'offered', 'rejected'];

const ApplicantsPanel = ({ jobId, jobTitle, onClose }) => {
  const { applications, loading, refetch } = useJobApplications(jobId);

  const updateStatus = async (appId, status) => {
    try {
      await api.put(`/applications/${appId}/status`, { status });
      toast.success(`Status updated to ${status}`);
      refetch();
    } catch {
      toast.error('Failed to update status');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Applicants</h2>
            <p className="text-sm text-gray-500">{jobTitle}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>

        <div className="overflow-y-auto flex-1 p-6">
          {loading ? <Spinner /> : applications.length === 0 ? (
            <EmptyState title="No applications yet" desc="Share the job posting to get applicants" />
          ) : (
            <div className="space-y-4">
              {applications.map(app => (
                <div key={app._id} className="border border-gray-200 rounded-xl p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm">
                        {app.applicant?.name?.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{app.applicant?.name}</p>
                        <p className="text-sm text-gray-500">{app.applicant?.email}</p>
                        {app.applicant?.headline && <p className="text-xs text-gray-500 mt-0.5">{app.applicant.headline}</p>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <StatusBadge status={app.status} />
                    </div>
                  </div>

                  {app.applicant?.skills?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {app.applicant.skills.slice(0, 5).map(s => (
                        <span key={s} className="text-xs bg-gray-50 border border-gray-200 px-2 py-0.5 rounded text-gray-600">{s}</span>
                      ))}
                    </div>
                  )}

                  {app.coverLetter && (
                    <p className="mt-3 text-sm text-gray-600 bg-gray-50 rounded-lg p-3 line-clamp-3">{app.coverLetter}</p>
                  )}

                  <div className="mt-3 flex items-center justify-between">
                    <p className="text-xs text-gray-400">Applied {formatDistanceToNow(new Date(app.createdAt), { addSuffix: true })}</p>
                    <div className="flex gap-2">
                      {app.applicant?.resume?.url && (
                        <a href={app.applicant.resume.url} target="_blank" rel="noreferrer"
                          className="text-xs text-blue-600 border border-blue-200 px-3 py-1 rounded-lg hover:bg-blue-50">
                          Resume
                        </a>
                      )}
                      <select
                        value={app.status}
                        onChange={e => updateStatus(app._id, e.target.value)}
                        className="text-xs border border-gray-200 rounded-lg px-2 py-1 outline-none">
                        <option value="applied">Applied</option>
                        {STATUSES.map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const EmployerDashboard = () => {
  const { user } = useAuth();
  const { jobs, loading, refetch } = useMyJobs();
  const [selectedJob, setSelectedJob] = useState(null);

  const toggleActive = async (jobId, current) => {
    try {
      await api.put(`/jobs/${jobId}`, { isActive: !current });
      toast.success(current ? 'Job paused' : 'Job activated');
      refetch();
    } catch {
      toast.error('Failed to update job');
    }
  };

  const deleteJob = async (jobId) => {
    if (!window.confirm('Delete this job posting?')) return;
    try {
      await api.delete(`/jobs/${jobId}`);
      toast.success('Job deleted');
      refetch();
    } catch {
      toast.error('Failed to delete job');
    }
  };

  const activeJobs   = jobs.filter(j => j.isActive);
  const totalApplicants = jobs.reduce((s, j) => s + (j.applicants || 0), 0);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Employer Dashboard</h1>
          <p className="text-gray-500 mt-1">{user?.name}</p>
        </div>
        <Link to="/employer/post-job"
          className="bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors">
          + Post New Job
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Jobs',      value: jobs.length,       color: 'blue'   },
          { label: 'Active Jobs',     value: activeJobs.length, color: 'green'  },
          { label: 'Total Applicants',value: totalApplicants,   color: 'purple' },
          { label: 'Total Views',     value: jobs.reduce((s,j) => s + (j.views||0), 0), color: 'orange' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-4 text-center">
            <p className={`text-3xl font-bold text-${s.color}-600`}>{s.value}</p>
            <p className="text-sm text-gray-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Jobs table */}
      <h2 className="font-semibold text-gray-900 mb-4">Your Job Postings</h2>

      {loading ? <Spinner /> : jobs.length === 0 ? (
        <EmptyState
          title="No jobs posted yet"
          desc="Create your first job posting to start receiving applications"
          action={
            <Link to="/employer/post-job" className="bg-blue-600 text-white px-6 py-2 rounded-xl text-sm font-medium hover:bg-blue-700">
              Post a Job
            </Link>
          }
        />
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-5 py-3 text-xs font-medium text-gray-500">Job Title</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-gray-500">Type</th>
                  <th className="text-center px-5 py-3 text-xs font-medium text-gray-500">Applicants</th>
                  <th className="text-center px-5 py-3 text-xs font-medium text-gray-500">Views</th>
                  <th className="text-center px-5 py-3 text-xs font-medium text-gray-500">Status</th>
                  <th className="text-right px-5 py-3 text-xs font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {jobs.map(job => (
                  <tr key={job._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-900">{job.title}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{job.location} · {formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-full capitalize">{job.jobType}</span>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <button onClick={() => setSelectedJob(job)}
                        className="font-semibold text-blue-600 hover:underline">
                        {job.applicants || 0}
                      </button>
                    </td>
                    <td className="px-5 py-4 text-center text-gray-600">{job.views || 0}</td>
                    <td className="px-5 py-4 text-center">
                      <button onClick={() => toggleActive(job._id, job.isActive)}
                        className={`text-xs px-3 py-1 rounded-full font-medium transition-colors ${
                          job.isActive ? 'bg-green-50 text-green-700 hover:bg-red-50 hover:text-red-700' : 'bg-gray-100 text-gray-500 hover:bg-green-50 hover:text-green-700'
                        }`}>
                        {job.isActive ? 'Active' : 'Paused'}
                      </button>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link to={`/employer/post-job/${job._id}`}
                          className="text-xs border border-gray-200 px-3 py-1 rounded-lg text-gray-600 hover:bg-gray-50">
                          Edit
                        </Link>
                        <button onClick={() => deleteJob(job._id)}
                          className="text-xs border border-red-200 px-3 py-1 rounded-lg text-red-600 hover:bg-red-50">
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedJob && (
        <ApplicantsPanel
          jobId={selectedJob._id}
          jobTitle={selectedJob.title}
          onClose={() => setSelectedJob(null)}
        />
      )}
    </div>
  );
};

export default EmployerDashboard;
