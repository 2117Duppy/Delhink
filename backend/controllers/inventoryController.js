const InventoryItem = require('../models/inventoryItem');

// Add a new inventory item
exports.addItem = async (req, res) => {
  const { hospitalId, itemName, itemType, quantity, unit, expiryDate, supplier } = req.body;
  if (!hospitalId || !itemName || !itemType || quantity == null || !unit) {
    return res.status(400).json({ msg: 'Missing required fields' });
  }

  try {
    const newItem = new InventoryItem({ hospitalId, itemName, itemType, quantity, unit, expiryDate, supplier });
    await newItem.save();
    res.status(201).json(newItem);
  } catch (err) {
    console.error('addItem Error:', err);
    res.status(500).send('Server Error');
  }
};

// Get inventory items
exports.getInventory = async (req, res) => {
  const { hospitalId, itemType, itemName } = req.query;
  try {
    const query = {};
    if (hospitalId) query.hospitalId = hospitalId;
    if (itemType) query.itemType = itemType;
    if (itemName) query.itemName = { $regex: itemName, $options: 'i' };

    const items = await InventoryItem.find(query).sort({ itemName: 1 }).lean();
    res.json(items);
  } catch (err) {
    console.error('getInventory Error:', err);
    res.status(500).send('Server Error');
  }
};

// Update inventory quantity
exports.updateQuantity = async (req, res) => {
  const { id, quantityChange } = req.body;
  if (!id || quantityChange == null) return res.status(400).json({ msg: 'Missing fields' });

  try {
    const item = await InventoryItem.findById(id);
    if (!item) return res.status(404).json({ msg: 'Inventory item not found' });

    const newQuantity = item.quantity + quantityChange;
    if (newQuantity < 0) return res.status(400).json({ msg: 'Quantity cannot be negative' });

    item.quantity = newQuantity;
    item.lastUpdated = new Date();
    await item.save();
    res.json(item);
  } catch (err) {
    console.error('updateQuantity Error:', err);
    res.status(500).send('Server Error');
  }
};

// Get items nearing expiry
exports.getExpiringItems = async (req, res) => {
  const { hospitalId, daysAhead = 30 } = req.query;
  try {
    const expiryThreshold = new Date();
    expiryThreshold.setDate(expiryThreshold.getDate() + parseInt(daysAhead));

    const query = { expiryDate: { $ne: null, $lte: expiryThreshold }, quantity: { $gt: 0 } };
    if (hospitalId) query.hospitalId = hospitalId;

    const items = await InventoryItem.find(query).sort({ expiryDate: 1 }).lean();
    res.json(items);
  } catch (err) {
    console.error('getExpiringItems Error:', err);
    res.status(500).send('Server Error');
  }
};
