const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');

// User Management
router.post('/users/register', adminController.registerUser);

// Doctor Management
router.post('/doctors/add', adminController.addDoctor);

// Staff Management
router.post('/staff/add', adminController.addStaff);

// Shift Management
router.post('/shifts/add', adminController.addShift);

// Attendance Management
router.post('/attendance/check-in', adminController.checkIn);
router.put('/attendance/check-out', adminController.checkOut);

// Billing Management
router.post('/billing/create', adminController.createBill);
router.put('/billing/update-payment', adminController.updateBillPayment);

module.exports = router;
