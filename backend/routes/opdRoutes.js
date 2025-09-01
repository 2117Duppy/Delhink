const express = require('express');
const router = express.Router();
const opdController = require('../controllers/opdController');

// @route   POST api/opd/generate-token
// @desc    Generate a new OPD token
// @access  Public (for self-check-in kiosks & mobile/web registration)
router.post('/generate-token', opdController.generateToken);

// @route   GET api/opd/status
// @desc    Get current OPD queue status for a hospital/department
// @access  Public (visible to patients & doctors)
router.get('/status', opdController.getQueueStatus);

// @route   PUT api/opd/update-status
// @desc    Update OPD token status
// @access  Private (for hospital staff)
router.put('/update-status', opdController.updateTokenStatus);

module.exports = router;
