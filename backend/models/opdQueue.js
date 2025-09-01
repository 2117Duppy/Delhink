const mongoose = require('mongoose');

const OPDQueueSchema = new mongoose.Schema({
  token: {
    type: String,
    required: true,
    unique: true, // Globally unique token
  },
  patientName: {
    type: String,
    required: true,
  },
  department: {
    type: String,
    required: true,
    index: true,
  },
  status: {
    type: String,
    enum: ['waiting', 'in-progress', 'completed', 'cancelled'],
    default: 'waiting',
  },
  priority: {
    type: String,
    enum: ['normal', 'emergency', 'elderly', 'pregnant'],
    default: 'normal',
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true, // For sorting by arrival time
  },
  hospitalId: {
    type: String,
    required: true,
    index: true,
  },
});

module.exports = mongoose.model('OPDQueue', OPDQueueSchema);
