// const mongoose = require('mongoose');
// const DoctorSchema = new mongoose.Schema({
//   username: { type: String, unique: true },
//   password: String
// });
// module.exports = mongoose.model('Doctor', DoctorSchema);



const mongoose = require('mongoose');
const doctorSchema = new mongoose.Schema({
  username: { type: String },
  password: { type: String },
  name: { type: String },
  email: { type: String },
  offDays: [String],
});
module.exports = mongoose.model('Doctor', doctorSchema);
