import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';

const CATEGORIES = ['Technology', 'Marketing', 'Finance', 'Healthcare', 'Design', 'Sales', 'Education', 'Engineering', 'HR', 'Operations'];
const JOB_TYPES  = ['full-time', 'part-time', 'contract', 'internship', 'freelance'];
const EXPERIENCE = ['entry', 'mid', 'senior', 'lead', 'any'];

const PostJob = () => {
  const navigate = useNavigate();
  const { id }   = useParams();
  const isEdit   = Boolean(id);

  const [form, setForm] = useState({
    title: '', description: '', location: '', remote: false,
    jobType: 'full-time', experience: 'any', category: 'Technology',
    skills: '', education: '',
    salaryMin: '', salaryMax: '',
  });
  const [loading, setLoading] = useState(false);

  // Load existing job for edit
  useEffect(() => {
    if (!isEdit) return;
    api.get(`/jobs/${id}`).then(({ data }) => {
      const j = data.job;
      setForm({
        title: j.title || '', description: j.description || '',
        location: j.location || '', remote: j.remote || false,
        jobType: j.jobType || 'full-time', experience: j.experience || 'any',
        category: j.category || 'Technology', skills: (j.skills || []).join(', '),
        education: j.education || '',
        salaryMin: j.salary?.min || '', salaryMax: j.salary?.max || '',
      });
    }).catch(() => toast.error('Failed to load job'));
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...form,
        skills: form.skills.split(',').map(s => s.trim()).filter(Boolean),
        salary: { min: Number(form.salaryMin), max: Number(form.salaryMax), currency: 'INR', period: 'yearly' },
      };
      delete payload.salaryMin;
      delete payload.salaryMax;

      if (isEdit) {
        await api.put(`/jobs/${id}`, payload);
        toast.success('Job updated!');
      } else {
        await api.post('/jobs', payload);
        toast.success('Job posted successfully!');
      }
      navigate('/employer');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to save job');
    } finally {
      setLoading(false);
    }
  };

  const Field = ({ label, required, children }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );

  const inputCls = "w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 transition-colors";

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">{isEdit ? 'Edit Job' : 'Post a New Job'}</h1>
        <p className="text-gray-500 mt-1">Fill in the details to {isEdit ? 'update' : 'publish'} the job posting</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-5">
          <h2 className="font-semibold text-gray-900 pb-2 border-b border-gray-100">Basic Information</h2>

          <Field label="Job Title" required>
            <input name="title" value={form.title} onChange={handleChange} required
              placeholder="e.g. Senior React Developer" className={inputCls} />
          </Field>

          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Category" required>
              <select name="category" value={form.category} onChange={handleChange} className={inputCls}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Job Type" required>
              <select name="jobType" value={form.jobType} onChange={handleChange} className={inputCls}>
                {JOB_TYPES.map(t => <option key={t} className="capitalize">{t}</option>)}
              </select>
            </Field>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Location" required>
              <input name="location" value={form.location} onChange={handleChange} required
                placeholder="e.g. Bangalore, Karnataka" className={inputCls} />
            </Field>
            <Field label="Experience Level">
              <select name="experience" value={form.experience} onChange={handleChange} className={inputCls}>
                {EXPERIENCE.map(e => <option key={e} className="capitalize">{e}</option>)}
              </select>
            </Field>
          </div>

          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" name="remote" checked={form.remote} onChange={handleChange}
              className="w-4 h-4 rounded border-gray-300 text-blue-600" />
            <span className="text-sm text-gray-700">This is a remote-friendly position</span>
          </label>
        </div>

        {/* Description */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-5">
          <h2 className="font-semibold text-gray-900 pb-2 border-b border-gray-100">Job Description</h2>
          <Field label="Full Description" required>
            <textarea name="description" value={form.description} onChange={handleChange} required rows={10}
              placeholder="Describe the role, responsibilities, requirements, and what makes this opportunity great..."
              className={`${inputCls} resize-none`} />
          </Field>
          <Field label="Required Skills">
            <input name="skills" value={form.skills} onChange={handleChange}
              placeholder="React, Node.js, MongoDB (comma separated)" className={inputCls} />
          </Field>
          <Field label="Education Requirement">
            <input name="education" value={form.education} onChange={handleChange}
              placeholder="e.g. B.Tech in Computer Science or equivalent" className={inputCls} />
          </Field>
        </div>

        {/* Salary */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-5">
          <h2 className="font-semibold text-gray-900 pb-2 border-b border-gray-100">Compensation</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Min Salary (₹/year)">
              <input type="number" name="salaryMin" value={form.salaryMin} onChange={handleChange}
                placeholder="e.g. 600000" className={inputCls} />
            </Field>
            <Field label="Max Salary (₹/year)">
              <input type="number" name="salaryMax" value={form.salaryMax} onChange={handleChange}
                placeholder="e.g. 1200000" className={inputCls} />
            </Field>
          </div>
          <p className="text-xs text-gray-400">Leave blank if you prefer not to disclose salary</p>
        </div>

        {/* Submit */}
        <div className="flex gap-3">
          <button type="button" onClick={() => navigate('/employer')}
            className="flex-1 sm:flex-none border border-gray-200 text-gray-600 px-8 py-3 rounded-xl font-medium hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button type="submit" disabled={loading}
            className="flex-1 sm:flex-none bg-blue-600 text-white px-8 py-3 rounded-xl font-medium hover:bg-blue-700 disabled:opacity-60 transition-colors">
            {loading ? 'Saving...' : isEdit ? 'Update Job' : 'Publish Job'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PostJob;
