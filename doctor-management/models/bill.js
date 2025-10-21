const mongoose = require('mongoose');

const billSchema = new mongoose.Schema({
  patientName: { type: String, required: true },
  service: { type: String, required: true },
  amount: { type: Number, required: true },
  status: { type: String, enum: ['Unpaid', 'Paid'], default: 'Unpaid' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Bill', billSchema);
