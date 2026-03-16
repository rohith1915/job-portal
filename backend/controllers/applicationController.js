const asyncHandler = require('express-async-handler');
const { Application } = require('../models/Company');
const Job = require('../models/Job');

// @desc  Apply for a job
// @route POST /api/applications/:jobId
exports.applyJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.jobId);
  if (!job || !job.isActive) { res.status(404); throw new Error('Job not found or closed'); }

  const existing = await Application.findOne({ job: req.params.jobId, applicant: req.user.id });
  if (existing) { res.status(400); throw new Error('Already applied to this job'); }

  const application = await Application.create({
    job:         req.params.jobId,
    applicant:   req.user.id,
    coverLetter: req.body.coverLetter,
    resume:      req.body.resume || req.user.resume,
    timeline:    [{ status: 'applied', message: 'Application submitted' }],
  });

  await Job.findByIdAndUpdate(req.params.jobId, { $inc: { applicants: 1 } });

  res.status(201).json({ success: true, application });
});

// @desc  Get all applications for the logged-in seeker
// @route GET /api/applications/my
exports.getMyApplications = asyncHandler(async (req, res) => {
  const applications = await Application.find({ applicant: req.user.id })
    .populate({ path: 'job', populate: { path: 'company', select: 'name logo' } })
    .sort('-createdAt');
  res.json({ success: true, applications });
});

// @desc  Get all applicants for a job (employer only)
// @route GET /api/applications/job/:jobId
exports.getJobApplications = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.jobId);
  if (!job) { res.status(404); throw new Error('Job not found'); }
  if (job.postedBy.toString() !== req.user.id && req.user.role !== 'admin') {
    res.status(403); throw new Error('Not authorised');
  }

  const applications = await Application.find({ job: req.params.jobId })
    .populate('applicant', 'name email headline skills avatar resume')
    .sort('-createdAt');

  res.json({ success: true, applications });
});

// @desc  Update application status (employer)
// @route PUT /api/applications/:id/status
exports.updateStatus = asyncHandler(async (req, res) => {
  const { status, message, interviewDate } = req.body;

  const application = await Application.findById(req.params.id).populate('job');
  if (!application) { res.status(404); throw new Error('Application not found'); }

  if (application.job.postedBy.toString() !== req.user.id && req.user.role !== 'admin') {
    res.status(403); throw new Error('Not authorised');
  }

  application.status = status;
  application.timeline.push({ status, message: message || `Status updated to ${status}` });
  if (interviewDate) application.interviewDate = interviewDate;

  await application.save();
  res.json({ success: true, application });
});

// @desc  Withdraw application (seeker)
// @route PUT /api/applications/:id/withdraw
exports.withdrawApplication = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id);
  if (!application) { res.status(404); throw new Error('Application not found'); }
  if (application.applicant.toString() !== req.user.id) {
    res.status(403); throw new Error('Not authorised');
  }
  application.status = 'withdrawn';
  application.timeline.push({ status: 'withdrawn', message: 'Applicant withdrew the application' });
  await application.save();
  res.json({ success: true, application });
});
