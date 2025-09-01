const mongoose = require('mongoose');

const InventoryItemSchema = new mongoose.Schema({
  hospitalId: {
    type: String,
    required: true,
    index: true,
  },
  itemName: {
    type: String,
    required: true,
  },
  itemType: {
    type: String,
    enum: ['medicine', 'consumable', 'medical_device'],
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 0,
  },
  unit: {
    type: String,
    required: true,
  },
  expiryDate: {
    type: Date,
    default: null,
  },
  supplier: {
    type: String,
  },
  lastUpdated: {
    type: Date,
    default: Date.now,
  },
});

// Optional: Ensure unique itemName per hospital
InventoryItemSchema.index({ hospitalId: 1, itemName: 1 }, { unique: true });

module.exports = mongoose.model('InventoryItem', InventoryItemSchema);
