const asyncHandler = require('express-async-handler');
const Job = require('../models/Job');

// @desc  Get all jobs (search + filter + paginate)
// @route GET /api/jobs
exports.getJobs = asyncHandler(async (req, res) => {
  const {
    keyword, location, jobType, experience, category,
    remote, salaryMin, salaryMax,
    page = 1, limit = 10, sort = '-createdAt',
  } = req.query;

  const query = { isActive: true };

  if (keyword) query.$text = { $search: keyword };
  if (location) query.location = { $regex: location, $options: 'i' };
  if (jobType)  query.jobType = jobType;
  if (experience) query.experience = experience;
  if (category) query.category = { $regex: category, $options: 'i' };
  if (remote === 'true') query.remote = true;
  if (salaryMin || salaryMax) {
    query['salary.min'] = {};
    if (salaryMin) query['salary.min'].$gte = Number(salaryMin);
    if (salaryMax) query['salary.max'] = { $lte: Number(salaryMax) };
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [jobs, total] = await Promise.all([
    Job.find(query)
      .populate('company', 'name logo location industry')
      .sort(sort)
      .skip(skip)
      .limit(Number(limit)),
    Job.countDocuments(query),
  ]);

  res.json({
    success: true,
    count: jobs.length,
    total,
    totalPages: Math.ceil(total / Number(limit)),
    currentPage: Number(page),
    jobs,
  });
});

// @desc  Get single job
// @route GET /api/jobs/:id
exports.getJob = asyncHandler(async (req, res) => {
  const job = await Job.findByIdAndUpdate(
    req.params.id,
    { $inc: { views: 1 } },
    { new: true }
  ).populate('company postedBy', 'name logo location email');

  if (!job) { res.status(404); throw new Error('Job not found'); }
  res.json({ success: true, job });
});

// @desc  Create job (employer only)
// @route POST /api/jobs
exports.createJob = asyncHandler(async (req, res) => {
  req.body.postedBy = req.user.id;
  req.body.company  = req.user.company;
  const job = await Job.create(req.body);
  res.status(201).json({ success: true, job });
});

// @desc  Update job
// @route PUT /api/jobs/:id
exports.updateJob = asyncHandler(async (req, res) => {
  let job = await Job.findById(req.params.id);
  if (!job) { res.status(404); throw new Error('Job not found'); }
  if (job.postedBy.toString() !== req.user.id && req.user.role !== 'admin') {
    res.status(403); throw new Error('Not authorised to update this job');
  }
  job = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  res.json({ success: true, job });
});

// @desc  Delete job
// @route DELETE /api/jobs/:id
exports.deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) { res.status(404); throw new Error('Job not found'); }
  if (job.postedBy.toString() !== req.user.id && req.user.role !== 'admin') {
    res.status(403); throw new Error('Not authorised');
  }
  await job.deleteOne();
  res.json({ success: true, message: 'Job deleted' });
});

// @desc  Get employer's own jobs
// @route GET /api/jobs/my
exports.getMyJobs = asyncHandler(async (req, res) => {
  const jobs = await Job.find({ postedBy: req.user.id }).populate('company', 'name logo');
  res.json({ success: true, jobs });
});
