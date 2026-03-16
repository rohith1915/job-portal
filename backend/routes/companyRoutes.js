const express = require('express');
const router = express.Router();
const asyncHandler = require('express-async-handler');
const { Company } = require('../models/Company');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

// Create company
router.post('/', protect, authorize('employer'), asyncHandler(async (req, res) => {
  req.body.owner = req.user.id;
  const company = await Company.create(req.body);
  await User.findByIdAndUpdate(req.user.id, { company: company._id });
  res.status(201).json({ success: true, company });
}));

// Get all companies
router.get('/', asyncHandler(async (req, res) => {
  const companies = await Company.find().populate('owner', 'name email');
  res.json({ success: true, companies });
}));

// Get single company
router.get('/:id', asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id).populate('owner', 'name');
  if (!company) { res.status(404); throw new Error('Company not found'); }
  res.json({ success: true, company });
}));

// Update company
router.put('/:id', protect, authorize('employer', 'admin'), asyncHandler(async (req, res) => {
  const company = await Company.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ success: true, company });
}));

module.exports = router;
