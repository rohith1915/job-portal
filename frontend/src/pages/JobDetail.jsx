import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useJob } from '../hooks/useJobs';
import { StatusBadge, Spinner } from '../components/common';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';

const JobDetail = () => {
  const { id }   = useParams();
  const navigate = useNavigate();
  const { user, isSeeker } = useAuth();
  const { job, loading }   = useJob(id);

  const [applying, setApplying]       = useState(false);
  const [showModal, setShowModal]     = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [submitting, setSubmitting]   = useState(false);

  const handleApply = async () => {
    if (!user) { navigate('/login'); return; }
    setSubmitting(true);
    try {
      await api.post(`/applications/${id}`, { coverLetter });
      toast.success('Application submitted!');
      setShowModal(false);
      setApplying(true);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to apply');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="max-w-4xl mx-auto px-4 py-8"><Spinner /></div>;
  if (!job)    return <div className="text-center py-20 text-gray-500">Job not found.</div>;

  const salary = job.salary?.min
    ? `₹${(job.salary.min / 100000).toFixed(0)}–${(job.salary.max / 100000).toFixed(0)} LPA`
    : 'Not disclosed';

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link to="/jobs" className="text-sm text-blue-600 hover:underline mb-6 block">← Back to jobs</Link>

      <div className="bg-white rounded-2xl border border-gray-200 p-6 md:p-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-2xl flex-shrink-0">
              {job.company?.name?.charAt(0)}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{job.title}</h1>
              <p className="text-gray-500 mt-0.5">{job.company?.name} · {job.location}</p>
              <p className="text-xs text-gray-400 mt-1">{formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })} · {job.views} views · {job.applicants} applicants</p>
            </div>
          </div>

          {isSeeker && !applying && (
            <button onClick={() => setShowModal(true)}
              className="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-blue-700 transition-colors whitespace-nowrap">
              Apply Now
            </button>
          )}
          {(applying) && <span className="text-green-600 font-medium text-sm">✓ Applied</span>}
        </div>

        {/* Badges */}
        <div className="flex flex-wrap gap-2 mb-6 pb-6 border-b border-gray-100">
          <span className="text-sm bg-blue-50 text-blue-700 px-3 py-1 rounded-full capitalize">{job.jobType}</span>
          <span className="text-sm bg-gray-100 text-gray-600 px-3 py-1 rounded-full capitalize">{job.experience} level</span>
          <span className="text-sm bg-purple-50 text-purple-700 px-3 py-1 rounded-full">{salary}</span>
          {job.remote && <span className="text-sm bg-green-50 text-green-700 px-3 py-1 rounded-full">Remote</span>}
          {job.category && <span className="text-sm bg-orange-50 text-orange-700 px-3 py-1 rounded-full">{job.category}</span>}
        </div>

        {/* Description */}
        <div className="mb-6">
          <h2 className="font-semibold text-gray-900 mb-3">Job Description</h2>
          <div className="text-sm text-gray-700 leading-7 whitespace-pre-wrap">{job.description}</div>
        </div>

        {/* Skills */}
        {job.skills?.length > 0 && (
          <div className="mb-6">
            <h2 className="font-semibold text-gray-900 mb-3">Required Skills</h2>
            <div className="flex flex-wrap gap-2">
              {job.skills.map(s => (
                <span key={s} className="text-sm bg-gray-50 border border-gray-200 px-3 py-1 rounded-lg text-gray-700">{s}</span>
              ))}
            </div>
          </div>
        )}

        {/* Apply button bottom */}
        {isSeeker && !applying && (
          <div className="pt-4 border-t border-gray-100">
            <button onClick={() => setShowModal(true)}
              className="w-full sm:w-auto bg-blue-600 text-white px-8 py-3 rounded-xl font-medium hover:bg-blue-700 transition-colors">
              Apply for this Position
            </button>
          </div>
        )}
        {!user && (
          <div className="pt-4 border-t border-gray-100">
            <p className="text-sm text-gray-500">
              <Link to="/login" className="text-blue-600 hover:underline">Login</Link> or <Link to="/register" className="text-blue-600 hover:underline">create an account</Link> to apply.
            </p>
          </div>
        )}
      </div>

      {/* Apply Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg">
            <h2 className="text-xl font-bold text-gray-900 mb-1">Apply for {job.title}</h2>
            <p className="text-sm text-gray-500 mb-5">{job.company?.name}</p>

            <div className="mb-4">
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">Cover Letter (optional)</label>
              <textarea
                value={coverLetter}
                onChange={e => setCoverLetter(e.target.value)}
                rows={5}
                placeholder="Tell the employer why you're a great fit..."
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-400 resize-none"
              />
            </div>

            <div className="flex gap-3">
              <button onClick={() => setShowModal(false)}
                className="flex-1 border border-gray-200 text-gray-600 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50">
                Cancel
              </button>
              <button onClick={handleApply} disabled={submitting}
                className="flex-1 bg-blue-600 text-white py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700 disabled:opacity-60">
                {submitting ? 'Submitting...' : 'Submit Application'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobDetail;
