const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');

// @route   POST api/inventory/add
// @desc    Add a new inventory item
// @access  Private (for hospital staff)
router.post('/add', inventoryController.addItem);

// @route   GET api/inventory
// @desc    Get inventory items (with filters)
// @access  Private (for hospital staff)
router.get('/', inventoryController.getInventory);

// @route   PUT api/inventory/update-quantity
// @desc    Update inventory item quantity (e.g., after dispensing or receiving stock)
// @access  Private (for hospital staff)
router.put('/update-quantity', inventoryController.updateQuantity);

// @route   GET api/inventory/expiring
// @desc    Get items nearing expiry
// @access  Private (for hospital staff)
router.get('/expiring', inventoryController.getExpiringItems);

module.exports = router;
