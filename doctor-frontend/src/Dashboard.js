import React, { useEffect, useState, useMemo } from "react";
import { Box, Typography, Paper, Grid } from "@mui/material";
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend, ResponsiveContainer
} from "recharts";

// Replace with your real fetch function if needed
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

function Dashboard() {
  const [appointments, setAppointments] = useState([]);
  const [bills, setBills] = useState([]);
  const [patients, setPatients] = useState([]);

  useEffect(() => {
    authFetch("http://localhost:5000/appointments")
      .then(res => res.json())
      .then(data => setAppointments(data));
    authFetch("http://localhost:5000/bills")
      .then(res => res.json())
      .then(data => setBills(data));
    authFetch("http://localhost:5000/patients")
      .then(res => res.json())
      .then(data => setPatients(data));
  }, []);

  // Chart data: Appointments per month
  const appointmentsPerMonthData = useMemo(() => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const counts = Array(12).fill(0);
    appointments.forEach(app => {
      if (app.date) {
        const d = new Date(app.date);
        counts[d.getMonth()]++;
      }
    });
    return months.map((month, i) => ({ month, count: counts[i] }));
  }, [appointments]);

  // Chart data: Revenue per month
  const revenueTrendData = useMemo(() => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const totals = Array(12).fill(0);
    bills.forEach(bill => {
      if (bill.date) {
        const d = new Date(bill.date);
        totals[d.getMonth()] += Number(bill.amount || 0);
      }
    });
    return months.map((month, i) => ({ month, revenue: totals[i] }));
  }, [bills]);

  // Today's appointments
  const todaysAppointments = useMemo(() => {
    const today = new Date();
    return appointments.filter(app => {
      if (!app.date) return false;
      const d = new Date(app.date);
      return d.toDateString() === today.toDateString();
    });
  }, [appointments]);

  // Recent patients (last 5 added)
  const recentPatients = useMemo(() => {
    return patients.slice(-5).reverse();
  }, [patients]);

  // Stats
  const stats = {
    totalPatients: patients.length,
    totalAppointments: appointments.length,
    totalBills: bills.length,
    totalRevenue: bills.reduce((sum, bill) => sum + Number(bill.amount || 0), 0),
    todaysAppointments,
    recentPatients
  };

  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4" gutterBottom>Admin Dashboard</Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: "center" }}>
            <Typography variant="h6">Total Patients</Typography>
            <Typography variant="h4">{stats.totalPatients}</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: "center" }}>
            <Typography variant="h6">Total Appointments</Typography>
            <Typography variant="h4">{stats.totalAppointments}</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: "center" }}>
            <Typography variant="h6">Total Bills</Typography>
            <Typography variant="h4">{stats.totalBills}</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: "center" }}>
            <Typography variant="h6">Total Revenue</Typography>
            <Typography variant="h4">₹{stats.totalRevenue}</Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Appointments Per Month (Bar Chart) */}
      <Box mt={5}>
        <Typography variant="h6" gutterBottom>Appointments Per Month</Typography>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={appointmentsPerMonthData}>
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <CartesianGrid strokeDasharray="3 3" />
            <Bar dataKey="count" fill="#1976d2" name="Appointments" />
          </BarChart>
        </ResponsiveContainer>
      </Box>

      {/* Revenue Trend (Line Chart) */}
      <Box mt={5}>
        <Typography variant="h6" gutterBottom>Revenue Trend</Typography>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={revenueTrendData}>
            <XAxis dataKey="month"/>
            <YAxis/>
            <Tooltip/>
            <Legend/>
            <CartesianGrid strokeDasharray="3 3"/>
            <Line type="monotone" dataKey="revenue" stroke="#43a047" name="Revenue"/>
          </LineChart>
        </ResponsiveContainer>
      </Box>

      <Box mt={4}>
        <Typography variant="h6">Today's Appointments</Typography>
        <ul>
          {stats.todaysAppointments.length === 0 && <li>No appointments today.</li>}
          {stats.todaysAppointments.map(app => (
            <li key={app._id}>
              {app.patient?.name || "Unknown"} with Dr. {app.doctorName} at {new Date(app.date).toLocaleTimeString()} - {app.reason}
            </li>
          ))}
        </ul>
      </Box>
      <Box mt={4}>
        <Typography variant="h6">Recent Patients</Typography>
        <ul>
          {stats.recentPatients.map(p => (
            <li key={p._id}>
              {p.name} (Age: {p.age}, Gender: {p.gender})
            </li>
          ))}
        </ul>
      </Box>
    </Box>
  );
}

export default Dashboard;
