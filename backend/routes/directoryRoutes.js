const express = require('express');
const router = express.Router();
const directoryController = require('../controllers/directoryController');

// @route   GET api/directory/hospitals
// @desc    Get list of all hospitals (for directory dropdown)
// @access  Public
router.get('/hospitals', directoryController.getAllHospitals);

// @route   POST api/directory/register-hospital
// @desc    Register a new hospital (Admin function)
// @access  Private (Admin only)
router.post('/register-hospital', directoryController.registerHospital);

// @route   POST api/directory/hospital-login
// @desc    Hospital Login (using unique hospital ID and user credentials)
// @access  Public
router.post('/hospital-login', directoryController.hospitalLogin);

// @route   PUT api/directory/hospitals/:hospitalId/update-manual-data
// @desc    Update manual bed and patient data for a hospital
// @access  Private (Hospital Admin only)
router.put('/hospitals/:hospitalId/update-manual-data', directoryController.updateHospitalManualData);

// @route   GET api/directory/hospitals/:hospitalId/doctors
// @desc    Get doctors associated with a specific hospital
// @access  Public
router.get('/hospitals/:hospitalId/doctors', directoryController.getDoctorsByHospitalId);

// @route   GET api/directory/hospitals/:hospitalId/staff
// @desc    Get staff associated with a specific hospital
// @access  Public
router.get('/hospitals/:hospitalId/staff', directoryController.getStaffByHospitalId);

module.exports = router;
