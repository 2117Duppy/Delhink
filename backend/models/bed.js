const mongoose = require('mongoose');

const BedSchema = new mongoose.Schema({
  hospitalId: {
    type: String,
    required: true,
    index: true, // For faster queries per hospital
  },
  bedNumber: {
    type: String,
    required: true,
  },
  bedType: {
    type: String,
    enum: ['ICU', 'General', 'Maternity', 'Special Care'],
    required: true,
  },
  isOccupied: {
    type: Boolean,
    default: false,
  },
  patientId: {
    type: String, // Reference to PostgreSQL patient_id
    default: null,
  },
  lastUpdated: {
    type: Date,
    default: Date.now,
  },
});

// Ensure uniqueness of bedNumber per hospital
BedSchema.index({ hospitalId: 1, bedNumber: 1 }, { unique: true });

module.exports = mongoose.model('Bed', BedSchema);
