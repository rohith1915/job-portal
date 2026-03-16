const express = require('express');
const router = express.Router();
const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

// Update profile
router.put('/profile', protect, asyncHandler(async (req, res) => {
  const fields = ['name', 'headline', 'bio', 'skills', 'experience', 'education', 'location', 'avatar', 'resume'];
  const updates = {};
  fields.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });
  const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true });
  res.json({ success: true, user });
}));

// Save / unsave job
router.put('/saved-jobs/:jobId', protect, authorize('seeker'), asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  const alreadySaved = user.savedJobs.includes(req.params.jobId);
  const update = alreadySaved
    ? { $pull: { savedJobs: req.params.jobId } }
    : { $addToSet: { savedJobs: req.params.jobId } };
  await User.findByIdAndUpdate(req.user.id, update);
  res.json({ success: true, saved: !alreadySaved });
}));

// Admin: get all users
router.get('/', protect, authorize('admin'), asyncHandler(async (req, res) => {
  const users = await User.find().select('-password');
  res.json({ success: true, users });
}));

module.exports = router;
