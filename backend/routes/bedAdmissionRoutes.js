const express = require('express');
const router = express.Router();
const bedAdmissionController = require('../controllers/bedAdmissionController');

// @route   GET api/beds/availability
// @desc    Get live bed availability
// @access  Public (visible to patients and staff)
router.get('/availability', bedAdmissionController.getBedAvailability);

// @route   POST api/beds/admit
// @desc    Admit a patient and assign a bed
// @access  Private (for hospital staff)
router.post('/admit', bedAdmissionController.admitPatient);

// @route   PUT api/beds/discharge
// @desc    Discharge a patient and free up a bed
// @access  Private (for hospital staff)
router.put('/discharge', bedAdmissionController.dischargePatient);

module.exports = router;
