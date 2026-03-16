import { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

// ─── useJobs ────────────────────────────────────────────────────────────────
export const useJobs = (params = {}) => {
  const [jobs, setJobs]       = useState([]);
  const [total, setTotal]     = useState(0);
  const [pages, setPages]     = useState(0);
  const [loading, setLoading] = useState(false);

  const fetch = useCallback(async (overrides = {}) => {
    setLoading(true);
    try {
      const { data } = await api.get('/jobs', { params: { ...params, ...overrides } });
      setJobs(data.jobs);
      setTotal(data.total);
      setPages(data.totalPages);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to load jobs');
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(params)]);

  useEffect(() => { fetch(); }, [fetch]);

  return { jobs, total, pages, loading, refetch: fetch };
};

// ─── useJob ─────────────────────────────────────────────────────────────────
export const useJob = (id) => {
  const [job, setJob]         = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    api.get(`/jobs/${id}`)
      .then(({ data }) => setJob(data.job))
      .catch(() => toast.error('Job not found'))
      .finally(() => setLoading(false));
  }, [id]);

  return { job, loading };
};

// ─── useMyApplications ──────────────────────────────────────────────────────
export const useMyApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading]           = useState(true);

  const fetch = useCallback(async () => {
    try {
      const { data } = await api.get('/applications/my');
      setApplications(data.applications);
    } catch {
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  return { applications, loading, refetch: fetch };
};

// ─── useJobApplications (employer) ──────────────────────────────────────────
export const useJobApplications = (jobId) => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading]           = useState(true);

  const fetch = useCallback(async () => {
    if (!jobId) return;
    try {
      const { data } = await api.get(`/applications/job/${jobId}`);
      setApplications(data.applications);
    } catch {
      toast.error('Failed to load applicants');
    } finally {
      setLoading(false);
    }
  }, [jobId]);

  useEffect(() => { fetch(); }, [fetch]);

  return { applications, loading, refetch: fetch };
};

// ─── useMyJobs (employer) ───────────────────────────────────────────────────
export const useMyJobs = () => {
  const [jobs, setJobs]       = useState([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    try {
      const { data } = await api.get('/jobs/my');
      setJobs(data.jobs);
    } catch {
      toast.error('Failed to load your jobs');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  return { jobs, loading, refetch: fetch };
};
