import Dashboard from './Dashboard';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import React, { useEffect, useState, useRef } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  useParams,
  useNavigate
} from "react-router-dom";
import {
  Button,
  TextField,
  Box,
  Typography,
  Paper,
  Container,
} from "@mui/material";
import { motion } from "framer-motion";

// --------- SHARED CODE ----------
const hospitalLogoURL = "https://cdn-icons-png.flaticon.com/512/2921/2921222.png";
const playClick = () => {
  const ctx =
    window._audioCtx ||
    (window._audioCtx = new (window.AudioContext ||
      window.webkitAudioContext)());
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = "triangle";
  o.frequency.setValueAtTime(520, ctx.currentTime);
  g.gain.setValueAtTime(0.05, ctx.currentTime);
  o.connect(g);
  g.connect(ctx.destination);
  o.start();
  o.frequency.linearRampToValueAtTime(240, ctx.currentTime + 0.13);
  g.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.13);
  o.stop(ctx.currentTime + 0.14);
};
function authFetch(url, options = {}) {
  const token = localStorage.getItem("token");
  return fetch(url, {
    ...options,
    headers: {
      ...(options.headers || {}),
      "Authorization": "Bearer " + token,
      "Content-Type": "application/json"
    }
  });
}
function ParticleBackground() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let animationFrameId;
    const dpr = window.devicePixelRatio || 1;
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const hues = [
      "#e3f2fd", "#2196f3", "#1e88e5", "#1976d2", "#0d47a1", "#90caf9", "#fff",
    ];
    const particles = Array.from({ length: 46 }).map(() => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 3 + Math.random() * 9,
      dx: -0.5 + Math.random(),
      dy: -0.45 + Math.random() * 0.9,
      color: hues[Math.floor(Math.random() * hues.length)],
      alpha: 0.15 + Math.random() * 0.35,
    }));
    function draw() {
      ctx.clearRect(0, 0, width, height);
      for (let p of particles) {
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = p.color;
        ctx.fill();
        ctx.shadowBlur = 0;
        p.x += p.dx; p.y += p.dy;
        if (p.x < -20) p.x = width + 10;
        if (p.x > width + 20) p.x = -10;
        if (p.y < -20) p.y = height + 10;
        if (p.y > height + 20) p.y = -10;
      }
      ctx.globalAlpha = 1;
      animationFrameId = requestAnimationFrame(draw);
    }
    draw();
    return () => cancelAnimationFrame(animationFrameId);
  }, []);
  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed", zIndex: -1, top: 0, left: 0, width: "100vw", height: "100vh",
        pointerEvents: "none", background: "linear-gradient(120deg, #1565c0 0%, #bbdefb 100%)"
      }}
      width={window.innerWidth}
      height={window.innerHeight}
    />
  );
}

function LogoutButton() {
  const navigate = useNavigate();
  const handleLogout = () => {
    localStorage.removeItem("token");
    alert("Logged out!");
    navigate("/login");
    window.location.reload();
  };
  return (
    <Button color="error" variant="contained" sx={{ ml: 2, fontWeight: "bold" }} onClick={handleLogout}>
      Logout
    </Button>
  );
}
function LoggedInUser() {
  return localStorage.getItem("token") ? (
    <Typography sx={{ ml: 2, color: "#fff", fontWeight: "bold" }}>Logged in</Typography>
  ) : null;
}

// --------- PATIENTS PAGE ----------
function PatientList() {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    authFetch("http://localhost:5000/patients").then(res => res.json()).then(data => setPatients(data));
  }, []);
  if (!localStorage.getItem("token")) {
    window.location.href = "/login";
    return null;
  }
  const deletePatient = async id => {
    playClick();
    await authFetch(`http://localhost:5000/patients/${id}`, { method: "DELETE" });
    setPatients(await (await authFetch("http://localhost:5000/patients")).json());
  };
  return (
    <>
      <ParticleBackground />
      <Container maxWidth="md" sx={{ py: 6 }}>
        <Paper elevation={15} sx={{
          width: '100%',
          maxWidth: 900,
          mx: "auto",
          p: { xs: 2, sm: 4 },
          borderRadius: "22px",
          background: "rgba(39,85,170,0.97)",
          minHeight: "80vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center"
        }}>
          <Box width="100%" display="flex" alignItems="center" justifyContent="center" mb={2}>
            <img src={hospitalLogoURL} alt="Hospital Logo" width={50} style={{ marginRight: 16 }} />
            <Typography variant="h4" color="white" sx={{
              fontWeight: 700, letterSpacing: 2, fontFamily: "'Poppins', Arial, sans-serif"
            }}>Patients</Typography>
          </Box>
          {/* Navigation Tabs - NOW WRAPPED AND RESPONSIVE */}
          <Box
            mb={4}
            display="flex"
            flexWrap="wrap"
            justifyContent="center"
            alignItems="center"
            gap={2}
            width="100%"
            sx={{ maxWidth: 800 }}
          >
            <Button
              variant="contained"
              color="primary"
              component={Link}
              to="/add-patient"
              sx={{ minWidth: 120, height: 44, borderRadius: 3, fontWeight: 700, fontSize: 16, letterSpacing: 1, fontFamily: 'Poppins, Arial', whiteSpace: 'nowrap' }}
              onClick={playClick}
            >Add Patient</Button>
            <Button
              variant="contained"
              color="primary"
              component={Link}
              to="/appointments"
              sx={{ minWidth: 120, height: 44, borderRadius: 3, fontWeight: 700, fontSize: 16, letterSpacing: 1, fontFamily: 'Poppins, Arial', whiteSpace: 'nowrap' }}
              onClick={playClick}
            >Appointments</Button>
            <Button
              variant="contained"
              color="primary"
              component={Link}
              to="/doctor-profile"
              sx={{ minWidth: 120, height: 44, borderRadius: 3, fontWeight: 700, fontSize: 16, letterSpacing: 1, fontFamily: 'Poppins, Arial', whiteSpace: 'nowrap' }}
              onClick={playClick}
            >Doctor Profile</Button>
            <Button
              variant="contained"
              color="primary"
              component={Link}
              to="/dashboard"
              sx={{ minWidth: 120, height: 44, borderRadius: 3, fontWeight: 700, fontSize: 16, letterSpacing: 1, fontFamily: 'Poppins, Arial', whiteSpace: 'nowrap' }}
              onClick={playClick}
            >Dashboard</Button>
            <Button
              variant="contained"
              color="success"
              component={Link}
              to="/billing"
              sx={{ minWidth: 100, height: 44, borderRadius: 3, fontWeight: 700, fontSize: 16, letterSpacing: 1, fontFamily: 'Poppins, Arial', whiteSpace: 'nowrap' }}
              onClick={playClick}
            >Billing</Button>
            <Button
              variant="contained"
              color="error"
              sx={{ minWidth: 100, height: 44, borderRadius: 3, fontWeight: 700, fontSize: 16, fontFamily: 'Poppins, Arial', whiteSpace: 'nowrap' }}
              onClick={() => {
                localStorage.removeItem("token");
                alert("Logged out!");
                window.location.reload();
              }}
            >Logout</Button>
          </Box>
          {/* End Navigation Tabs */}
          <TextField
            label="Search Patients"
            placeholder="Search by name or gender..."
            margin="normal"
            variant="outlined"
            value={search}
            onChange={e => setSearch(e.target.value.toLowerCase())}
            fullWidth
            sx={{ mb: 2, backgroundColor: "#fff", borderRadius: 2 }}
          />
          <Button
            variant="contained"
            color="info"
            sx={{ mb: 2, fontWeight: "bold" }}
            onClick={() => {
              const csvRows = [
                ["Name", "Age", "Gender"],
                ...patients.map(p => [p.name, p.age, p.gender])
              ];
              const csvContent = csvRows.map(row => row.join(",")).join("\n");
              const blob = new Blob([csvContent], { type: "text/csv" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = "patients.csv";
              a.click();
              URL.revokeObjectURL(url);
            }}
          >
            Export Patients (CSV)
          </Button>
          <Box width="100%" mt={2}>
            {patients
              .filter(
                p =>
                  p.name.toLowerCase().includes(search) ||
                  (p.gender && p.gender.toLowerCase().includes(search))
              )
              .map(patient => (
                <motion.div key={patient._id}
                  whileHover={{ scale: 1.024, boxShadow: "0 2px 15px #bbdefbb5", backgroundColor: "rgba(3,169,244,0.14)" }}
                  style={{
                    marginBottom: 16, padding: 20, borderRadius: 10,
                    backgroundColor: "rgba(187, 222, 251, 0.18)", color: "#fff",
                    display: "flex", flexDirection: "column", gap: 6,
                  }}>
                  <Typography variant="h6" sx={{ fontWeight: 700, color: "#fff", mb: 0.2 }}>{patient.name}</Typography>
                  <Typography sx={{ fontSize: 14, color: "#e3f2fd", mb: 1 }}>Age: {patient.age} | {patient.gender}</Typography>
                  <Box mt={1}>
                    <Button variant="contained" color="error" size="small"
                      sx={{ fontWeight: 700, borderRadius: 2, px: 2.2, backgroundColor: "#ff5252", "&:hover": { backgroundColor: "#ff1744" } }}
                      onClick={() => deletePatient(patient._id)}>Delete</Button>
                    <Button variant="outlined" component={Link} to={`/patient-history/${patient._id}`}
                      sx={{ ml: 2, fontWeight: "bold", color: "#e3f2fd", borderColor: "#e3f2fd" }}
                      onClick={playClick}>View Medical History</Button>
                    <Button variant="outlined" component={Link} to={`/patient/${patient._id}`}
                      sx={{ ml: 2, fontWeight: "bold", color: "#bbdefb", borderColor: "#bbdefb" }}
                      onClick={playClick}>Details/Edit</Button>
                  </Box>
                </motion.div>
              ))}
            {patients.length === 0 && (
              <Typography color="#bbdefb" align="center" sx={{ mt: 6, fontWeight: 600 }}>
                No patients found. Click "Add New Patient" to get started!
              </Typography>
            )}
          </Box>
        </Paper>
      </Container>
    </>
  );
}




// --------- ADD PATIENT PAGE ----------
function AddPatient() {
  const [form, setForm] = useState({ name: "", age: "", gender: "" });
  const navigate = useNavigate();
  if (!localStorage.getItem("token")) {
    window.location.href = "/login";
    return null;
  }
  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });
  const handleSubmit = async e => {
    e.preventDefault();
    playClick();
    await authFetch("http://localhost:5000/patients", {
      method: "POST",
      body: JSON.stringify({
        name: form.name,
        age: form.age,
        gender: form.gender
      }),
    });
    navigate("/");
  };
  return (
    <>
      <ParticleBackground />
      <Container maxWidth="sm" sx={{ pt: 10, pb: 8 }}>
        <Paper elevation={14} sx={{ p: 5, borderRadius: 5, background: "rgba(255,255,255,0.95)" }}>
          <Typography variant="h4" align="center" gutterBottom fontWeight={700}
            sx={{ fontFamily: "'Poppins', Arial, sans-serif", letterSpacing: 1, color: "#1976d2", mb: 3 }}>
            Add New Patient
          </Typography>
          <form onSubmit={handleSubmit}>
            <TextField label="Name" name="name" value={form.name} onChange={handleChange} required fullWidth margin="normal" sx={{ mb: 2 }} />
            <TextField label="Age" name="age" type="number" value={form.age} onChange={handleChange} required fullWidth margin="normal" sx={{ mb: 2 }} />
            <TextField label="Gender" name="gender" value={form.gender} onChange={handleChange} fullWidth margin="normal" />
            <Button variant="contained" color="primary" type="submit" fullWidth sx={{ fontWeight: 700, mt: 3, letterSpacing: 1 }}>Save Patient</Button>
            <Button variant="text" color="secondary" fullWidth sx={{ mt: 3, fontWeight: 700 }}
              onClick={() => { playClick(); navigate("/"); }}>Back to Patients List</Button>
          </form>
        </Paper>
      </Container>
    </>
  );
}

// --------- PATIENT DETAILS PAGE ----------
function PatientDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [form, setForm] = useState({ name: "", age: "", gender: "" });
  useEffect(() => {
    authFetch("http://localhost:5000/patients").then(res => res.json()).then(data => {
      const p = data.find(x => x._id === id);
      setPatient(p); setForm(p);
    });
  }, [id]);
  if (!localStorage.getItem("token")) {
    window.location.href = "/login";
    return null;
  }
  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });
  const handleSave = async () => {
    playClick();
    await authFetch(`http://localhost:5000/patients/${id}`, {
      method: "PATCH", body: JSON.stringify(form),
    });
    navigate("/");
  };
  if (!patient) return (<Box m={10}><Typography variant="h5" align="center" color="textSecondary" fontWeight={500}>Loading...</Typography></Box>);
  return (
    <>
      <ParticleBackground />
      <Container maxWidth="sm" sx={{ pt: 8, pb: 8 }}>
        <Box display="flex" justifyContent="center" mb={1}>
          <img src={hospitalLogoURL} alt="Hospital Logo" width={52} />
        </Box>
        <Paper elevation={14} sx={{ p: 5, borderRadius: 5, background: "rgba(255,255,255,0.98)" }}>
          <Typography variant="h4" align="center" gutterBottom fontWeight={700}
            sx={{ fontFamily: "'Poppins', Arial, sans-serif", mb: 3, color: "#1976d2" }}>
            {`Patient Details - ${patient.name}`}
          </Typography>
          <TextField label="Name" name="name" onChange={handleChange} value={form.name || ""} fullWidth margin="normal" />
          <TextField label="Age" name="age" type="number" onChange={handleChange} value={form.age || ""} fullWidth margin="normal" />
          <TextField label="Gender" name="gender" onChange={handleChange} value={form.gender || ""} fullWidth margin="normal" />
          <Button variant="contained" color="primary" onClick={handleSave} fullWidth sx={{ mt: 3, fontWeight: 700, letterSpacing: 1 }}>Save Changes</Button>
          <Button variant="text" color="secondary" fullWidth sx={{ mt: 3, fontWeight: 700 }}
            onClick={() => { playClick(); navigate("/"); }}>Back to Patients List</Button>
          <Button variant="outlined" component={Link} to={`/patient-history/${id}`} fullWidth sx={{ mt: 2, fontWeight: "bold" }} onClick={playClick}>
            View Medical History
          </Button>
        </Paper>
      </Container>
    </>
  );
}

// --------- APPOINTMENTS PAGE ----------

function Appointments() {
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [form, setForm] = useState({
    patient: "",
    doctorName: "",
    date: "",
    reason: "",
    diagnosis: "",
    tests: "",
    prescription: "",
    followUp: ""
  });
  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date());

  useEffect(() => {
    authFetch("http://localhost:5000/patients")
      .then(res => res.json())
      .then(data => setPatients(data));
    authFetch("http://localhost:5000/appointments")
      .then(res => res.json())
      .then(data => setAppointments(data));
  }, []);

  if (!localStorage.getItem("token")) {
    window.location.href = "/login";
    return null;
  }

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    playClick();
    await authFetch("http://localhost:5000/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" }, // <--- THIS LINE FIXES SAVE ISSUE!
      body: JSON.stringify(form),
    });
    setForm({
      patient: "",
      doctorName: "",
      date: "",
      reason: "",
      diagnosis: "",
      tests: "",
      prescription: "",
      followUp: ""
    });
    authFetch("http://localhost:5000/appointments")
      .then(res => res.json())
      .then(data => setAppointments(data));
  };

  const deleteAppointment = async id => {
    playClick();
    await authFetch(`http://localhost:5000/appointments/${id}`, { method: "DELETE" });
    authFetch("http://localhost:5000/appointments")
      .then(res => res.json())
      .then(data => setAppointments(data));
  };

  const upcoming = appointments.filter(app => {
    const now = new Date();
    const appDate = new Date(app.date);
    return appDate > now && (appDate - now) < 1000 * 60 * 60 * 24;
  });

  const exportAppointments = () => {
    const csvRows = [
      [
        "Patient Name",
        "Doctor",
        "Date",
        "Reason",
        "Diagnosis",
        "Tests",
        "Prescription",
        "FollowUp"
      ],
      ...appointments.map(a => [
        a.patient?.name || "",
        a.doctorName || "",
        a.date ? new Date(a.date).toLocaleString() : "",
        a.reason || "",
        a.diagnosis || "",
        a.tests || "",
        a.prescription || "",
        a.followUp || ""
      ])
    ];
    const csvContent = csvRows.map(row => row.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "appointments.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <ParticleBackground />
      <Container maxWidth="sm" sx={{ py: 6 }}>
        <Paper elevation={15} sx={{
          maxWidth: 540, mx: "auto", p: { xs: 2, sm: 4 },
          borderRadius: "22px", background: "rgba(33,150,243,0.97)",
          minHeight: "70vh", display: "flex", flexDirection: "column",
          alignItems: "center",
        }}>
          <Box width="100%" display="flex" alignItems="center" justifyContent="center" mb={2}>
            <img src={hospitalLogoURL} alt="Hospital Logo" width={45} style={{ marginRight: 14 }} />
            <Typography variant="h4" color="white" sx={{
              fontWeight: 700, letterSpacing: 2, fontFamily: "'Poppins', Arial, sans-serif"
            }}>Appointments</Typography>
          </Box>
          <Box width="100%" mb={3}>
            <form onSubmit={handleSubmit}>
              <TextField
                select
                SelectProps={{ native: true }}
                label="Patient"
                name="patient"
                value={form.patient}
                onChange={handleChange}
                required
                fullWidth
                margin="normal"
                sx={{ mb: 2, backgroundColor: "#e3f2fd", borderRadius: 2 }}
              >
                <option value="">Select a patient</option>
                {patients.map(p => (
                  <option key={p._id} value={p._id}>
                    {p.name} (Age: {p.age})
                  </option>
                ))}
              </TextField>
              <TextField
                label="Doctor Name"
                name="doctorName"
                value={form.doctorName}
                onChange={handleChange}
                required
                fullWidth
                margin="normal"
                sx={{ mb: 2, backgroundColor: "#e3f2fd", borderRadius: 2 }}
              />
              <TextField
                type="datetime-local"
                label="Date & Time"
                name="date"
                value={form.date}
                onChange={handleChange}
                required
                fullWidth
                margin="normal"
                InputLabelProps={{ shrink: true }}
                sx={{ mb: 2, backgroundColor: "#e3f2fd", borderRadius: 2 }}
              />
              <TextField
                label="Reason"
                name="reason"
                value={form.reason}
                onChange={handleChange}
                fullWidth
                margin="normal"
                sx={{ backgroundColor: "#e3f2fd", borderRadius: 2 }}
              />
              <TextField
                label="Diagnosis"
                name="diagnosis"
                value={form.diagnosis}
                onChange={handleChange}
                fullWidth
                margin="normal"
                sx={{ backgroundColor: "#e3f2fd", borderRadius: 2 }}
              />
              <TextField
                label="Tests"
                name="tests"
                value={form.tests}
                onChange={handleChange}
                fullWidth
                margin="normal"
                sx={{ backgroundColor: "#e3f2fd", borderRadius: 2 }}
              />
              <TextField
                label="Prescription"
                name="prescription"
                value={form.prescription}
                onChange={handleChange}
                fullWidth
                margin="normal"
                sx={{ backgroundColor: "#e3f2fd", borderRadius: 2 }}
              />
              <TextField
                label="Follow-Up"
                name="followUp"
                value={form.followUp}
                onChange={handleChange}
                fullWidth
                margin="normal"
                sx={{ backgroundColor: "#e3f2fd", borderRadius: 2 }}
              />
              <Button
                variant="contained"
                color="secondary"
                type="submit"
                fullWidth
                sx={{
                  mt: 3,
                  fontWeight: 700,
                  letterSpacing: 1,
                  backgroundColor: "#8e24aa",
                  "&:hover": { backgroundColor: "#5e35b1" },
                }}
                onClick={playClick}
              >
                Book Appointment
              </Button>
            </form>
          </Box>

          <Button
            variant="contained"
            color="info"
            sx={{ mb: 2, fontWeight: "bold" }}
            onClick={exportAppointments}
          >
            Export Appointments (CSV)
          </Button>

          {upcoming.length > 0 && (
            <Paper elevation={6} sx={{ mb: 2, p: 2, backgroundColor: "#fffde7", border: "2px solid #fbc02d" }}>
              <Typography variant="h6" color="warning.main">
                Reminder: You have {upcoming.length} appointment(s) in the next 24 hours!
              </Typography>
              {upcoming.map(app => (
                <Typography key={app._id} sx={{ color: "#1976d2" }}>
                  {app.patient?.name || "Unknown"} with Dr. {app.doctorName} at {new Date(app.date).toLocaleString()}
                </Typography>
              ))}
            </Paper>
          )}

          <TextField
            label="Search Appointments"
            placeholder="Search by doctor, reason, or patient..."
            margin="normal"
            variant="outlined"
            value={search}
            onChange={e => setSearch(e.target.value.toLowerCase())}
            fullWidth
            sx={{ mb: 2, backgroundColor: "#fff", borderRadius: 2 }}
          />

          <Box width="100%" mb={2}>
            <Calendar
              onChange={setSelectedDate}
              value={selectedDate}
              tileContent={({ date, view }) => {
                if (view === 'month') {
                  const hasApp = appointments.some(
                    app => new Date(app.date).toDateString() === date.toDateString()
                  );
                  return hasApp ? <span style={{ color: 'red', fontWeight: 'bold' }}>•</span> : null;
                }
              }}
            />
          </Box>

          <Box width="100%" mt={2}>
            {appointments
              .filter(app =>
                (app.doctorName && app.doctorName.toLowerCase().includes(search)) ||
                (app.reason && app.reason.toLowerCase().includes(search)) ||
                (app.patient && app.patient.name && app.patient.name.toLowerCase().includes(search))
              )
              .filter(app => new Date(app.date).toDateString() === selectedDate.toDateString())
              .map(app => (
                <Paper key={app._id}
                  elevation={6}
                  sx={{
                    mb: 2,
                    p: 2,
                    borderRadius: 3,
                    background: "linear-gradient(100deg, #e3f2fd 90%, #bbdefb 10%)",
                  }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "#1976d2" }}>
  {app.patient?.name ||
    (typeof app.patient === "string"
      ? (patients.find(p => p._id === app.patient)?.name || "Unknown")
      : "Unknown")}
</Typography>

                  <Typography sx={{ fontSize: 15, fontWeight: 500, color: "#1565c0" }}>
                    with Dr. {app.doctorName} on {new Date(app.date).toLocaleString()}<br />
                    Reason: {app.reason}
                  </Typography>
                  <Typography sx={{ color: "#1976d2" }}>Diagnosis: {app.diagnosis || "N/A"}</Typography>
                  <Typography sx={{ color: "#1976d2" }}>Tests: {app.tests || "N/A"}</Typography>
                  <Typography sx={{ color: "#1976d2" }}>Prescription: {app.prescription || "N/A"}</Typography>
                  <Typography sx={{ color: "#1976d2" }}>Follow-Up: {app.followUp || "N/A"}</Typography>
                  <Button variant="contained" color="error" size="small" sx={{ mt: 1, fontWeight: 500 }}
                    onClick={() => deleteAppointment(app._id)}>
                    Delete
                  </Button>
                </Paper>
              ))}
            {appointments
              .filter(app =>
                (app.doctorName && app.doctorName.toLowerCase().includes(search)) ||
                (app.reason && app.reason.toLowerCase().includes(search)) ||
                (app.patient && app.patient.name && app.patient.name.toLowerCase().includes(search))
              )
              .filter(app => new Date(app.date).toDateString() === selectedDate.toDateString()).length === 0 && (
                <Typography color="#bbdefb" align="center" sx={{ mt: 6, fontWeight: 600 }}>
                  No appointments for this date.
                </Typography>
              )}
          </Box>
        </Paper>
      </Container>
    </>
  );
}



// --------- BILLING PAGE ----------
function Billing() {
  const [bills, setBills] = useState([]);
  const [form, setForm] = useState({ patientName: "", service: "", amount: "", status: "Unpaid" });
  useEffect(() => {
    fetch("http://localhost:5000/bills")
      .then(res => res.json())
      .then(data => setBills(data));
  }, []);
  if (!localStorage.getItem("token")) {
    window.location.href = "/login";
    return null;
  }
  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });
  const handleSubmit = async e => {
    e.preventDefault();
    playClick();
    await fetch("http://localhost:5000/bills", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm({ patientName: "", service: "", amount: "", status: "Unpaid" });
    fetch("http://localhost:5000/bills")
      .then(res => res.json())
      .then(data => setBills(data));
  };
  const markPaid = async id => {
    playClick();
    await fetch(`http://localhost:5000/bills/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "Paid" }),
    });
    fetch("http://localhost:5000/bills")
      .then(res => res.json())
      .then(data => setBills(data));
  };
  const deleteBill = async id => {
    playClick();
    await fetch(`http://localhost:5000/bills/${id}`, { method: "DELETE" });
    fetch("http://localhost:5000/bills")
      .then(res => res.json())
      .then(data => setBills(data));
  };
  return (
    <>
      <ParticleBackground />
      <Container maxWidth="sm" sx={{ py: 6 }}>
        <Paper elevation={16} sx={{
          maxWidth: 560, mx: "auto", p: { xs: 2, sm: 4 },
          borderRadius: "22px", background: "rgba(40,70,120,0.97)",
          minHeight: "70vh", display: "flex", flexDirection: "column", alignItems: "center"
        }}>
          <Box width="100%" display="flex" alignItems="center" justifyContent="center" mb={2}>
            <img src={hospitalLogoURL} alt="Hospital Logo" width={45} style={{ marginRight: 14 }} />
            <Typography variant="h4" color="white" sx={{ fontWeight: 700, letterSpacing: 2, fontFamily: "'Poppins', Arial, sans-serif" }}>
              Billing
            </Typography>
          </Box>
          <form onSubmit={handleSubmit} style={{ width: "100%" }}>
            <TextField
              label="Patient Name"
              name="patientName"
              value={form.patientName}
              onChange={handleChange}
              required
              fullWidth
              margin="dense"
              sx={{ mb: 1.5, backgroundColor: "#e3f2fd", borderRadius: 2 }}
            />
            <TextField
              label="Service"
              name="service"
              value={form.service}
              onChange={handleChange}
              required
              fullWidth
              margin="dense"
              sx={{ mb: 1.5, backgroundColor: "#e3f2fd", borderRadius: 2 }}
            />
            <TextField
              label="Amount"
              name="amount"
              type="number"
              value={form.amount}
              onChange={handleChange}
              required
              fullWidth
              margin="dense"
              sx={{ mb: 1.5, backgroundColor: "#e3f2fd", borderRadius: 2 }}
            />
            <Button variant="contained" color="primary" type="submit" fullWidth sx={{ mt: 2, fontWeight: 700, letterSpacing: 1 }} onClick={playClick}>
              Add Bill
            </Button>
          </form>
          <Box width="100%" mt={4}>
            {bills.map(bill => (
              <Paper key={bill._id} elevation={7} sx={{
                mb: 2, p: 2, borderRadius: 2,
                backgroundColor: bill.status === "Paid" ? "#c8e6c9" : "#fffde7"
              }}>
                <Typography variant="h6" sx={{ color: "#1976d2", fontWeight: 600 }}>{bill.patientName}</Typography>
                <Typography sx={{ color: "#455a64" }}>Service: {bill.service}</Typography>
                <Typography sx={{ color: "#455a64" }}>Amount: ₹{bill.amount}</Typography>
                <Typography sx={{ fontWeight: 700, color: bill.status === "Paid" ? "#388e3c" : "#fbc02d" }}>Status: {bill.status}</Typography>
                {bill.status === "Unpaid" && (
                  <Button
                    variant="contained"
                    color="success"
                    size="small"
                    sx={{ mt: 1, fontWeight: 700 }}
                    onClick={() => markPaid(bill._id)}
                  >
                    Mark as Paid
                  </Button>
                )}
                <Button
                  variant="outlined"
                  color="error"
                  size="small"
                  sx={{ mt: 1, ml: 2, fontWeight: 700 }}
                  onClick={() => deleteBill(bill._id)}
                >
                  Delete
                </Button>
              </Paper>
            ))}
            {bills.length === 0 && (
              <Typography align="center" color="#bbdefb" sx={{ mt: 5 }}>
                No bills yet. Add a bill above!
              </Typography>
            )}
          </Box>
        </Paper>
      </Container>
    </>
  );
}

// --------- DOCTOR PROFILE PAGE ----------
function DoctorProfile() {
  const [profile, setProfile] = useState({ name: "", email: "", offDays: [] });
  const [newOffDay, setNewOffDay] = useState("");
  const [totalDays, setTotalDays] = useState(0);
  const [workingDays, setWorkingDays] = useState(0);
  useEffect(() => {
    authFetch("http://localhost:5000/doctor-profile")
      .then(res => res.json())
      .then(data => {
        setProfile(data || { name: "", email: "", offDays: [] });
      });
  }, []);
  useEffect(() => {
    let today = new Date();
    let daysPassed = today.getDate();
    setTotalDays(daysPassed);
    setWorkingDays(daysPassed - (profile.offDays ? profile.offDays.length : 0));
  }, [profile.offDays]);
  if (!localStorage.getItem("token")) {
    window.location.href = "/login";
    return null;
  }
  const handleProfileChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };
  const handleSaveProfile = async () => {
    playClick();
    await authFetch("http://localhost:5000/doctor-profile", {
      method: "PATCH",
      body: JSON.stringify(profile),
    });
    alert("Profile saved!");
  };
  const addOffDay = async () => {
    if (newOffDay && !profile.offDays.includes(newOffDay)) {
      const updated = [...profile.offDays, newOffDay];
      setProfile({ ...profile, offDays: updated });
      setNewOffDay("");
      playClick();
      await authFetch("http://localhost:5000/doctor-profile", {
        method: "PATCH",
        body: JSON.stringify({ offDays: updated }),
      });
    }
  };
  const removeOffDay = async (day) => {
    const updated = profile.offDays.filter(d => d !== day);
    setProfile({ ...profile, offDays: updated });
    playClick();
    await authFetch("http://localhost:5000/doctor-profile", {
      method: "PATCH",
      body: JSON.stringify({ offDays: updated }),
    });
  };
  return (
    <>
      <ParticleBackground />
      <Container maxWidth="sm" sx={{ pt: 6, pb: 8 }}>
        <Paper elevation={16} sx={{ p: 5, borderRadius: 5, background: "rgba(33,150,243,0.85)" }}>
          <Typography variant="h4" gutterBottom color="white" fontWeight="bold" sx={{ mb: 3 }}>
            Doctor Profile & Leave Tracker
          </Typography>
          <Typography variant="h6" color="white" sx={{ mb: 1 }}>
            Profile Info
          </Typography>
          <TextField
            label="Name"
            name="name"
            value={profile.name}
            onChange={handleProfileChange}
            fullWidth
            margin="normal"
            sx={{ backgroundColor: "#e3f2fd", borderRadius: 2 }}
          />
          <TextField
            label="Email"
            name="email"
            value={profile.email}
            onChange={handleProfileChange}
            type="email"
            fullWidth
            margin="normal"
            sx={{ backgroundColor: "#e3f2fd", borderRadius: 2 }}
          />
          <Button variant="contained" color="primary" onClick={handleSaveProfile} sx={{ mt: 2, fontWeight: "bold" }}>
            Save Profile
          </Button>
          <Box sx={{ mt: 5 }}>
            <Typography variant="h6" color="white" sx={{ mb: 2 }}>
              Leave Tracker
            </Typography>
            <Typography color="white" sx={{ mb: 1 }}>
              Total Days Passed: {totalDays}
            </Typography>
            <Typography color="white" sx={{ mb: 3 }}>
              Working Days: {workingDays}
            </Typography>
            <TextField
              label="Add Off Day"
              type="date"
              value={newOffDay}
              onChange={(e) => setNewOffDay(e.target.value)}
              fullWidth
              sx={{ backgroundColor: "#e3f2fd", borderRadius: 2 }}
            />
            <Button onClick={addOffDay} variant="contained" color="secondary" sx={{ mt: 2, fontWeight: "bold" }}>
              Add Off Day
            </Button>
            <Box mt={3}>
              {profile.offDays && profile.offDays.length === 0 && <Typography color="white">No off days recorded.</Typography>}
              {profile.offDays && profile.offDays.map((day) => (
                <Box key={day} sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mt: 1, p: 1, backgroundColor: "#64b5f6bb", borderRadius: 1 }}>
                  <Typography color="white">{day}</Typography>
                  <Button size="small" variant="contained" color="error" onClick={() => removeOffDay(day)}>Remove</Button>
                </Box>
              ))}
            </Box>
          </Box>
        </Paper>
      </Container>
    </>
  );
}

// --------- PATIENT HISTORY PAGE ----------
function PatientHistory() {
  const { id } = useParams();
  const [appointments, setAppointments] = useState([]);
  const [notesMap, setNotesMap] = useState({});
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setLoading(true);
    authFetch(`http://localhost:5000/patients/${id}/appointments`)
      .then(res => res.json())
      .then(data => {
        setAppointments(data);
        const notesObj = {};
        data.forEach(app => { notesObj[app._id] = app.notes || ""; });
        setNotesMap(notesObj);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);
  if (!localStorage.getItem("token")) {
    window.location.href = "/login";
    return null;
  }
  const handleNoteChange = (appId, val) => {
    setNotesMap({ ...notesMap, [appId]: val });
  };
  const saveNote = async (appId) => {
    playClick();
    await authFetch(`http://localhost:5000/appointments/${appId}/notes`, {
      method: "PATCH",
      body: JSON.stringify({ notes: notesMap[appId] }),
    });
    alert("Note saved!");
  };
  if (loading) {
    return <Typography sx={{ mt: 10, textAlign: "center" }}>Loading patient history...</Typography>;
  }
  return (
    <>
      <ParticleBackground />
      <Container maxWidth="sm" sx={{ py: 6 }}>
        <Paper elevation={16} sx={{ p: 4, borderRadius: 5, background: "rgba(33,150,243,0.85)" }}>
          <Typography variant="h4" fontWeight="bold" gutterBottom color="white" sx={{ mb: 3 }}>
            Patient Medical History
          </Typography>
          {appointments.length === 0 ? (
            <Typography color="white" sx={{ fontStyle: "italic" }}>
              No appointment history found for this patient.
            </Typography>
          ) : (
            appointments.map(app => (
              <Box key={app._id} sx={{ mb: 3, backgroundColor: "rgba(255,255,255,0.15)", borderRadius: 2, p: 2 }}>
                <Typography variant="h6" fontWeight="600" color="#e3f2fd">
                  Appointment on {new Date(app.date).toLocaleDateString()} with Dr. {app.doctorName}
                </Typography>
                <Typography color="#e3f2fd" sx={{ mb: 1 }}>
                  Reason: {app.reason || "N/A"}
                </Typography>
                <Typography sx={{ color: "#e3f2fd", mb: 1 }}>Diagnosis: {app.diagnosis || "N/A"}</Typography>
<Typography sx={{ color: "#e3f2fd", mb: 1 }}>Tests: {app.tests || "N/A"}</Typography>
<Typography sx={{ color: "#e3f2fd", mb: 1 }}>Prescription: {app.prescription || "N/A"}</Typography>
<Typography sx={{ color: "#e3f2fd", mb: 1 }}>Follow-Up: {app.followUp || "N/A"}</Typography>

                <TextField
                  label="Doctor's Notes"
                  multiline
                  rows={3}
                  fullWidth
                  variant="filled"
                  value={notesMap[app._id] || ""}
                  onChange={e => handleNoteChange(app._id, e.target.value)}
                  sx={{ backgroundColor: "rgba(255,255,255,0.2)", mb: 1 }}
                />
                <Button variant="contained" size="small" sx={{ fontWeight: "bold" }} onClick={() => saveNote(app._id)}>
                  Save Note
                </Button>
              </Box>
            ))
          )}
          <Button variant="outlined" component={Link} to={`/patient/${id}`} sx={{ mt: 4, fontWeight: "bold" }}>
            Back to Patient Details
          </Button>
        </Paper>
      </Container>
    </>
  );
}

// --------- AUTH: REGISTER & LOGIN ----------
function Register() {
  const [form, setForm] = useState({ username: "", password: "" });
  const navigate = useNavigate();
  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });
  const handleSubmit = async e => {
    e.preventDefault();
    const res = await fetch("http://localhost:5000/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    const data = await res.json();
    if (res.ok) {
      alert("Registration successful! Please login.");
      navigate("/login");
    } else {
      alert(data.error || "Registration failed");
    }
  };
  return (
    <Container maxWidth="xs" sx={{ pt: 10 }}>
      <Paper sx={{ p: 4, borderRadius: 3 }}>
        <Typography variant="h5" align="center" gutterBottom>Register</Typography>
        <form onSubmit={handleSubmit}>
          <TextField label="Username" name="username" value={form.username} onChange={handleChange} fullWidth margin="normal" required />
          <TextField label="Password" name="password" type="password" value={form.password} onChange={handleChange} fullWidth margin="normal" required />
          <Button type="submit" variant="contained" color="primary" fullWidth sx={{ mt: 2 }}>Register</Button>
          <Button component={Link} to="/login" fullWidth sx={{ mt: 1 }}>Already have an account? Login</Button>
        </form>
      </Paper>
    </Container>
  );
}

function Login() {
  const [form, setForm] = useState({ username: "", password: "" });
  const navigate = useNavigate();
  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });
  const handleSubmit = async e => {
    e.preventDefault();
    const res = await fetch("http://localhost:5000/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    const data = await res.json();
    if (data.token) {
      localStorage.setItem("token", data.token);
      alert("Login successful!");
      navigate("/");
      window.location.reload();
    } else {
      alert(data.error || "Login failed");
    }
  };
  return (
    <Container maxWidth="xs" sx={{ pt: 10 }}>
      <Paper sx={{ p: 4, borderRadius: 3 }}>
        <Typography variant="h5" align="center" gutterBottom>Login</Typography>
        <form onSubmit={handleSubmit}>
          <TextField label="Username" name="username" value={form.username} onChange={handleChange} fullWidth margin="normal" required />
          <TextField label="Password" name="password" type="password" value={form.password} onChange={handleChange} fullWidth margin="normal" required />
          <Button type="submit" variant="contained" color="primary" fullWidth sx={{ mt: 2 }}>Login</Button>
          <Button component={Link} to="/register" fullWidth sx={{ mt: 1 }}>Don't have an account? Register</Button>
        </form>
      </Paper>
    </Container>
  );
}

// --------- APP ROUTES ----------
function App() {
  return (
    <Router>
      <Routes>
        <Route path="/dashboard" element={<Dashboard />} />

        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<PatientList />} />
        <Route path="/add-patient" element={<AddPatient />} />
        <Route path="/patient/:id" element={<PatientDetails />} />
        <Route path="/appointments" element={<Appointments />} />
        <Route path="/billing" element={<Billing />} />
        <Route path="/doctor-profile" element={<DoctorProfile />} />
        <Route path="/patient-history/:id" element={<PatientHistory />} />
      </Routes>
    </Router>
  );
}

export default App;
