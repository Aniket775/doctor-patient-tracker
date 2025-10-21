const mongoose = require('mongoose');
const AppointmentSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  doctorName: String,
  date: Date, // This must be Date type!
  reason: String,
  notes: String,
  diagnosis: String,
  tests: String,
  prescription: String,
  followUp: String
});
module.exports = mongoose.model('Appointment', AppointmentSchema);
