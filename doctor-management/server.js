require('dotenv').config();

const express = require('express');
const app = express();
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });


// MODELS
const Bill = require('./models/bill');
const Doctor = require('./models/Doctor');
const Patient = require('./models/Patient');
const Appointment = require('./models/Appointment');

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));


// MONGOOSE CONNECT
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('Connected to MongoDB Atlas!'))
.catch((err) => console.error('MongoDB connection error:', err));

// AUTH MIDDLEWARE
function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: "No token" });
  const token = auth.split(' ')[1];
  try {
    req.user = jwt.verify(token, "secretkey");
    next();
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
}

// ------------------------ DOCTOR AUTH ------------------------
app.post('/register', async (req, res) => {
  try {
    const hashedPassword = await bcrypt.hash(req.body.password, 10);
    const doctor = new Doctor({ username: req.body.username, password: hashedPassword });
    await doctor.save();
    res.status(201).json({ message: 'Doctor registered!' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/login', async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ username: req.body.username });
    if (!doctor) return res.status(400).json({ error: 'Invalid username' });
    const isMatch = await bcrypt.compare(req.body.password, doctor.password);
    if (!isMatch) return res.status(400).json({ error: 'Invalid password' });
    const token = jwt.sign({ id: doctor._id }, "secretkey");
    res.json({ token });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ------------------------ PATIENT ROUTES ------------------------
app.post('/patients', authMiddleware, async (req, res) => {
  try {
    const patient = new Patient({
      name: req.body.name,
      age: req.body.age,
      gender: req.body.gender,
      doctor: req.user.id
    });
    await patient.save();
    res.status(201).json(patient);
  } catch (err) {
    console.error("Error saving patient:", err);
    res.status(400).json({ error: err.message });
  }
});

app.get('/patients', authMiddleware, async (req, res) => {
  try {
    const patients = await Patient.find({ doctor: req.user.id });
    res.json(patients);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/patients/:id', authMiddleware, async (req, res) => {
  try {
    const patient = await Patient.findOne({ _id: req.params.id, doctor: req.user.id });
    res.json(patient);
  } catch (err) {
    res.status(404).json({ error: 'Patient not found' });
  }
});

app.delete('/patients/:id', authMiddleware, async (req, res) => {
  try {
    await Patient.deleteOne({ _id: req.params.id, doctor: req.user.id });
    res.json({ message: 'Patient deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/patients/:id', authMiddleware, async (req, res) => {
  try {
    const patient = await Patient.findOneAndUpdate(
      { _id: req.params.id, doctor: req.user.id },
      req.body,
      { new: true }
    );
    res.json(patient);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// --------------------- APPOINTMENT ROUTES ---------------------
app.post('/appointments', authMiddleware, async (req, res) => {
  console.log("APPOINTMENT REQUEST BODY:", req.body);

  try {
    if (!req.body.patient || !req.body.doctorName || !req.body.date) {
      return res.status(400).json({ error: "All fields are required!" });
    }
    const appointment = new Appointment({
      patient: req.body.patient,
      doctor: req.user.id,
      doctorName: req.body.doctorName,
      date: new Date(req.body.date),
      reason: req.body.reason,
      notes: req.body.notes || "",
      diagnosis: req.body.diagnosis || "",
  tests: req.body.tests || "",
  prescription: req.body.prescription || "",
  followUp: req.body.followUp || ""
    });
    await appointment.save();
    res.status(201).json(appointment);
  } catch (err) {
    console.error("Error saving appointment:", err);
    res.status(400).json({ error: err.message });
  }
});

app.get('/appointments', authMiddleware, async (req, res) => {
  try {
    const appointments = await Appointment.find({ doctor: req.user.id }).populate('patient');
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/patients/:id/appointments', authMiddleware, async (req, res) => {
  try {
    const appointments = await Appointment.find({ patient: req.params.id, doctor: req.user.id }).populate('patient');
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/appointments/:id', authMiddleware, async (req, res) => {
  try {
    const appointment = await Appointment.findOneAndUpdate(
      { _id: req.params.id, doctor: req.user.id },
      req.body,
      { new: true }
    );
    res.json(appointment);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/appointments/:id', authMiddleware, async (req, res) => {
  try {
    await Appointment.deleteOne({ _id: req.params.id, doctor: req.user.id });
    res.json({ message: 'Appointment cancelled' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/appointments/:id/notes', authMiddleware, async (req, res) => {
  try {
    const appointment = await Appointment.findOneAndUpdate(
      { _id: req.params.id, doctor: req.user.id },
      { notes: req.body.notes },
      { new: true }
    );
    res.json(appointment);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// --------------------- BILL ROUTES --------------------
app.post('/bills', async (req, res) => {
  try {
    const bill = new Bill(req.body);
    await bill.save();
    res.status(201).json(bill);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/bills', async (req, res) => {
  try {
    const bills = await Bill.find();
    res.json(bills);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/bills/:id', async (req, res) => {
  try {
    const bill = await Bill.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(bill);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/bills/:id', async (req, res) => {
  try {
    await Bill.findByIdAndDelete(req.params.id);
    res.json({ message: 'Bill deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/upload', upload.single('file'), (req, res) => {
  // You can also link the file to a patient or appointment here if needed
  res.json({ filename: req.file.filename, originalname: req.file.originalname });
});


// ------------------ DOCTOR PROFILE ROUTES ------------------
app.get('/doctor-profile', authMiddleware, async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.user.id);
    res.json(doctor);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/doctor-profile', authMiddleware, async (req, res) => {
  try {
    const doctor = await Doctor.findByIdAndUpdate(req.user.id, req.body, { new: true });
    res.json(doctor);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ------------------ ADMIN DASHBOARD ------------------
app.get('/admin-dashboard-stats', authMiddleware, async (req, res) => {
  try {
    const [patients, appointments, bills] = await Promise.all([
      Patient.countDocuments({ doctor: req.user.id }),
      Appointment.countDocuments({ doctor: req.user.id }),
      Bill.find()
    ]);
    const totalRevenue = bills.reduce((sum, bill) => sum + (Number(bill.amount) || 0), 0);

    // Today's appointments
    const today = new Date();
    today.setHours(0,0,0,0);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const todaysAppointments = await Appointment.find({
      doctor: req.user.id,
      date: { $gte: today, $lt: tomorrow }
    }).populate('patient');

    // Recent patients (last 5)
    const recentPatients = await Patient.find({ doctor: req.user.id }).sort({ _id: -1 }).limit(5);

    res.json({
      totalPatients: patients,
      totalAppointments: appointments,
      totalBills: bills.length,
      totalRevenue,
      todaysAppointments,
      recentPatients
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// -------------------- SERVER LISTEN ---------------------
app.listen(5000, () => {
  console.log('Server running on port 5000');
});
