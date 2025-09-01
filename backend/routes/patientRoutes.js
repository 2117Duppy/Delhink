const express = require('express');
const router = express.Router();
const patientController = require('../controllers/patientController');

// @route   POST api/patients/register
// @desc    Register a new patient
// @access  Public
router.post('/register', patientController.registerPatient);

// @route   GET api/patients/:patientId
// @desc    Get patient profile by ID
// @access  Private (patient or authorized staff)
router.get('/:patientId', patientController.getPatientProfile);

// @route   POST api/patients/book-appointment
// @desc    Book an OPD appointment
// @access  Public (for patients)
router.post('/book-appointment', patientController.bookAppointment);

// @route   GET api/patients/:patientId/appointments
// @desc    Get patient's appointments
// @access  Private (patient or authorized staff)
router.get('/:patientId/appointments', patientController.getPatientAppointments);

// @route   POST api/patients/medical-record
// @desc    Add a medical record (prescription, test result, etc.)
// @access  Private (for authorized staff)
router.post('/medical-record', patientController.addMedicalRecord);

// @route   GET api/patients/:patientId/medical-records
// @desc    Get patient's medical records
// @access  Private (patient or authorized staff)
router.get('/:patientId/medical-records', patientController.getMedicalRecords);

module.exports = router;
