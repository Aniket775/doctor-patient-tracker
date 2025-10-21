const mongoose = require('mongoose');
const patientSchema = new mongoose.Schema({
  name: String,
  age: Number,
  gender: String,
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true }
});
module.exports = mongoose.model('Patient', patientSchema);
