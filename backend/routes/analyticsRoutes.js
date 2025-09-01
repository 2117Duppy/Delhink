const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');

// @route   GET api/analytics/opd-load
// @desc    Get current OPD loads across hospitals
// @access  Private (for admin/city officials)
router.get('/opd-load', analyticsController.getOPDLoad);

// @route   GET api/analytics/bed-occupancy
// @desc    Get bed occupancy rates across Delhi (or specific hospital/type)
// @access  Private (for admin/city officials)
router.get('/bed-occupancy', analyticsController.getBedOccupancy);

// @route   GET api/analytics/inventory-usage-trends
// @desc    Get medicine/consumable usage trends
// @access  Private (for admin/city officials)
router.get('/inventory-usage-trends', analyticsController.getInventoryUsageTrends);

// @route   GET api/analytics/admission-trends
// @desc    Get patient admission trends
// @access  Private (for admin/city officials)
router.get('/admission-trends', analyticsController.getAdmissionTrends);

module.exports = router;
