// ─── routes/applicationRoutes.js ─────────────────────────────────────────────
const express = require('express');
const router = express.Router();
const {
  applyJob, getMyApplications, getJobApplications, updateStatus, withdrawApplication,
} = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/auth');

router.post('/:jobId',           protect, authorize('seeker'), applyJob);
router.get('/my',                protect, authorize('seeker'), getMyApplications);
router.get('/job/:jobId',        protect, authorize('employer', 'admin'), getJobApplications);
router.put('/:id/status',        protect, authorize('employer', 'admin'), updateStatus);
router.put('/:id/withdraw',      protect, authorize('seeker'), withdrawApplication);

module.exports = router;
