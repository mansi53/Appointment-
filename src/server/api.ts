/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Router } from "express";
import * as db from "./db";

const apiRouter = Router();

// Track sessions simple dictionary
const activeSessions: { [key: string]: { id: string; role: "patient" | "doctor" | "admin"; name: string } } = {};

// ---------------------------------------------
// Authentication Endpoints
// ---------------------------------------------

apiRouter.post("/auth/register", (req, res) => {
  const { name, email, phone, password, age, gender } = req.body;
  
  if (!name || !email || !password) {
    return res.status(400).json({ error: "Name, email, and password are required" });
  }

  // Check unique email
  if (db.patients.some(p => p.email.toLowerCase() === email.toLowerCase())) {
    return res.status(400).json({ error: "Email already registered" });
  }

  const patient_id = "pat_" + Math.random().toString(36).substr(2, 9);
  const newPatient: db.Patient = {
    patient_id,
    name,
    email,
    phone: phone || "",
    password, // Plain for simulation
    age: parseInt(age) || 25,
    gender: gender || "Other",
    medicalHistory: ["None reported"],
    created_at: new Date().toISOString()
  };

  db.patients.push(newPatient);

  // Auto-login
  const sessionToken = "token_" + Math.random().toString(36).substr(2, 9);
  activeSessions[sessionToken] = {
    id: patient_id,
    role: "patient",
    name
  };

  res.status(201).json({
    message: "Registration successful",
    token: sessionToken,
    user: { id: patient_id, role: "patient", name, email }
  });
});

apiRouter.post("/auth/login", (req, res) => {
  const { email, password, role } = req.body;

  if (!email || !password || !role) {
    return res.status(400).json({ error: "Email, password, and role are required" });
  }

  const sessionToken = "token_" + Math.random().toString(36).substr(2, 9);

  if (role === "admin") {
    // Check admin hardcoded login
    if (email === "admin" && password === "admin123") {
      activeSessions[sessionToken] = {
        id: "admin_1",
        role: "admin",
        name: "Clinic Administrator"
      };
      return res.status(200).json({
        token: sessionToken,
        user: { id: "admin_1", role: "admin", name: "Clinic Administrator" }
      });
    }
    return res.status(401).json({ error: "Invalid Admin Credentials" });
  }

  if (role === "doctor") {
    const doctor = db.doctors.find(d => d.name.toLowerCase().includes(email.toLowerCase()) || d.doctor_id === email);
    if (doctor) {
      // Mock password is "doctor123" for simplicity
      if (password === "doctor123") {
        activeSessions[sessionToken] = {
          id: doctor.doctor_id,
          role: "doctor",
          name: doctor.name
        };
        return res.status(200).json({
          token: sessionToken,
          user: { id: doctor.doctor_id, role: "doctor", name: doctor.name }
        });
      }
    }
    return res.status(401).json({ error: "Invalid Doctor Credentials. Use doctor name & doctor123" });
  }

  if (role === "patient") {
    const patient = db.patients.find(p => p.email.toLowerCase() === email.toLowerCase());
    if (patient && patient.password === password) {
      activeSessions[sessionToken] = {
        id: patient.patient_id,
        role: "patient",
        name: patient.name
      };
      return res.status(200).json({
        token: sessionToken,
        user: { id: patient.patient_id, role: "patient", name: patient.name, email: patient.email }
      });
    }
    return res.status(401).json({ error: "Invalid email or password" });
  }

  res.status(400).json({ error: "Invalid role specified" });
});

apiRouter.post("/auth/logout", (req, res) => {
  const token = req.headers.authorization;
  if (token && activeSessions[token]) {
    delete activeSessions[token];
  }
  res.status(200).json({ message: "Logout successful" });
});

// Middleware helper
function getSession(req: any) {
  const token = req.headers.authorization;
  return token ? activeSessions[token] : null;
}

apiRouter.get("/auth/me", (req, res) => {
  const sess = getSession(req);
  if (!sess) {
    return res.status(401).json({ error: "Authentication required" });
  }
  res.status(200).json({ user: sess });
});

// ---------------------------------------------
// Patient Enpoints
// ---------------------------------------------

// List doctors for booking
apiRouter.get("/patients/doctors", (req, res) => {
  res.status(200).json({ doctors: db.doctors });
});

// Book appointment
apiRouter.post("/patients/book", (req, res) => {
  const sess = getSession(req);
  if (!sess || sess.role !== "patient") {
    return res.status(401).json({ error: "Patient authorization required" });
  }

  const { doctor_id, date, time } = req.body;
  if (!doctor_id || !date || !time) {
    return res.status(400).json({ error: "Doctor, date, and time are required" });
  }

  const result = db.createAppointment(sess.id, doctor_id, date, time);
  res.status(201).json({
    message: "Appointment and Queue booked successfully",
    appointment: result.appointment,
    queue: result.queue
  });
});

// View My Appointments (Patient)
apiRouter.get("/patients/appointments", (req, res) => {
  const sess = getSession(req);
  if (!sess || sess.role !== "patient") {
    return res.status(401).json({ error: "Patient authentication required" });
  }

  // Find appointments with doctor information
  const list = db.appointments
    .filter(a => a.patient_id === sess.id)
    .map(a => {
      const doctor = db.doctors.find(d => d.doctor_id === a.doctor_id);
      const queue = db.queues.find(q => q.appointment_id === a.appointment_id);
      return {
        ...a,
        doctor: doctor ? { name: doctor.name, specialization: doctor.specialization } : null,
        queue: queue || null
      };
    });

  res.status(200).json({ appointments: list });
});

// Track Queue (Patient)
apiRouter.get("/patients/track-queue/:queueId", (req, res) => {
  const { queueId } = req.params;
  const queueEntry = db.queues.find(q => q.queue_id === queueId);
  if (!queueEntry) {
    return res.status(404).json({ error: "Queue slot not found" });
  }

  const appointment = db.appointments.find(a => a.appointment_id === queueEntry.appointment_id);
  const doctor = appointment ? db.doctors.find(d => d.doctor_id === appointment.doctor_id) : null;

  // Calculate position: Count how many "Waiting" entries exist for this doctor before this one as of created_at
  let position = 0;
  let currentServingQueue: db.QueueEntry | null = null;

  if (appointment && doctor && queueEntry.queue_status === "Waiting") {
    const doctorAppointments = db.appointments.filter(
      a => a.doctor_id === doctor.doctor_id && a.appointment_date === "2026-06-16"
    );
    const activeAptIds = doctorAppointments.map(a => a.appointment_id);
    
    // Waiting queue
    const waitingQueues = db.queues
      .filter(q => activeAptIds.includes(q.appointment_id) && q.queue_status === "Waiting")
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

    position = waitingQueues.findIndex(q => q.queue_id === queueId) + 1;

    // Current patient serving
    const currentActive = db.queues.find(q => activeAptIds.includes(q.appointment_id) && q.queue_status === "Active");
    if (currentActive) {
      currentServingQueue = currentActive;
    }
  } else if (appointment && doctor && queueEntry.queue_status === "Active") {
    position = 0; // Currently in session
    currentServingQueue = queueEntry;
  }

  // Get doctor's current patient being served name
  let currentServingPatientName = "None";
  if (currentServingQueue) {
    const sApt = db.appointments.find(a => a.appointment_id === currentServingQueue?.appointment_id);
    const sPat = sApt ? db.patients.find(p => p.patient_id === sApt.patient_id) : null;
    if (sPat) {
      currentServingPatientName = sPat.name;
    }
  }

  res.status(200).json({
    queue: queueEntry,
    doctor: doctor ? { name: doctor.name, specialization: doctor.specialization } : null,
    position,
    currentServingNumber: currentServingQueue ? currentServingQueue.queue_number : "None",
    currentServingPatientName,
    appointment_status: appointment ? appointment.status : "Waiting"
  });
});

// View My System Notifications
apiRouter.get("/patients/notifications", (req, res) => {
  const sess = getSession(req);
  if (!sess) {
    return res.status(401).json({ error: "Auth required" });
  }

  const list = db.notifications.filter(n => n.patient_id === sess.id);
  res.status(200).json({ notifications: list });
});

// View / Update profile
apiRouter.get("/patients/profile", (req, res) => {
  const sess = getSession(req);
  if (!sess || sess.role !== "patient") {
    return res.status(401).json({ error: "Patient authentication required" });
  }
  const patient = db.patients.find(p => p.patient_id === sess.id);
  res.status(200).json({ patient });
});

apiRouter.put("/patients/profile", (req, res) => {
  const sess = getSession(req);
  if (!sess || sess.role !== "patient") {
    return res.status(401).json({ error: "Patient authentication required" });
  }

  const { phone, age, gender, medicalHistory } = req.body;
  const idx = db.patients.findIndex(p => p.patient_id === sess.id);
  if (idx !== -1) {
    if (phone) db.patients[idx].phone = phone;
    if (age) db.patients[idx].age = parseInt(age);
    if (gender) db.patients[idx].gender = gender;
    if (medicalHistory) db.patients[idx].medicalHistory = Array.isArray(medicalHistory) ? medicalHistory : [medicalHistory];
    
    return res.status(200).json({ message: "Profile updated successfully", patient: db.patients[idx] });
  }
  res.status(404).json({ error: "Patient not found" });
});


// ---------------------------------------------
// Doctor Dashboard Endpoints
// ---------------------------------------------

apiRouter.get("/doctor/queue", (req, res) => {
  const sess = getSession(req);
  if (!sess || sess.role !== "doctor") {
    return res.status(401).json({ error: "Doctor authorization required" });
  }

  // Get current queue state
  const doctorId = sess.id;
  const docAppointments = db.appointments.filter(
    a => a.doctor_id === doctorId && a.appointment_date === "2026-06-16"
  );
  
  const activeAptIds = docAppointments.map(a => a.appointment_id);

  const fullQueue = db.queues
    .filter(q => activeAptIds.includes(q.appointment_id))
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
    .map(q => {
      const apt = db.appointments.find(a => a.appointment_id === q.appointment_id)!;
      const patient = db.patients.find(p => p.patient_id === apt.patient_id)!;
      return {
        ...q,
        patient: patient ? { name: patient.name, age: patient.age, gender: patient.gender, medicalHistory: patient.medicalHistory, phone: patient.phone, id: patient.patient_id } : null,
        appointment_time: apt?.appointment_time
      };
    });

  const activeEntry = fullQueue.find(q => q.queue_status === "Active") || null;
  const waitingList = fullQueue.filter(q => q.queue_status === "Waiting");
  const pastList = fullQueue.filter(q => q.queue_status === "Completed" || q.queue_status === "Skipped");

  res.status(200).json({
    active: activeEntry,
    waiting: waitingList,
    completed: pastList
  });
});

apiRouter.post("/doctor/queue/start-next", (req, res) => {
  const sess = getSession(req);
  if (!sess || sess.role !== "doctor") {
    return res.status(401).json({ error: "Doctor authorization required" });
  }
  db.startNextConsultation(sess.id);
  res.status(200).json({ message: "Started next consultation successfully" });
});

apiRouter.post("/doctor/queue/complete-current", (req, res) => {
  const sess = getSession(req);
  if (!sess || sess.role !== "doctor") {
    return res.status(401).json({ error: "Doctor authorization required" });
  }
  db.completeCurrentConsultation(sess.id);
  res.status(200).json({ message: "Completed current consultation" });
});

apiRouter.post("/doctor/queue/skip-current", (req, res) => {
  const sess = getSession(req);
  if (!sess || sess.role !== "doctor") {
    return res.status(401).json({ error: "Doctor authorization required" });
  }
  db.skipCurrentPatient(sess.id);
  res.status(200).json({ message: "Current patient skipped" });
});


// ---------------------------------------------
// Admin Endpoints
// ---------------------------------------------

apiRouter.get("/admin/summary", (req, res) => {
  const sess = getSession(req);
  if (!sess || sess.role !== "admin") {
    return res.status(401).json({ error: "Admin authorization required" });
  }

  // Build metrics for charts
  const totalDoctors = db.doctors.length;
  const totalPatients = db.patients.length;
  const totalAppointments = db.appointments.length;
  
  // Calculate daily stats (group by status)
  const activeQueues = db.queues.filter(q => q.queue_status === "Active" || q.queue_status === "Waiting").length;
  const completedToday = db.queues.filter(q => q.queue_status === "Completed").length;

  // Relational aggregates for chart reports
  // Count by Specialization
  const specializationCounts: { [key: string]: number } = {};
  db.doctors.forEach(d => {
    specializationCounts[d.specialization] = (specializationCounts[d.specialization] || 0) + 1;
  });

  const specializationReport = Object.keys(specializationCounts).map(spec => ({
    name: spec,
    value: specializationCounts[spec]
  }));

  // Daily consultation reports (Mock data matching daily consultation metrics)
  const dailyConsultationsData = [
    { name: "Mon", count: 18 },
    { name: "Tue (Today)", count: totalAppointments },
    { name: "Wed", count: 15 },
    { name: "Thu", count: 20 },
    { name: "Fri", count: 22 },
    { name: "Sat", count: 10 }
  ];

  // Activities logs (combining notification items or recent admin log list)
  const recentLogs = db.notifications.slice(0, 10).map(n => ({
    id: n.id,
    message: n.message,
    time: n.timestamp
  }));

  res.status(200).json({
    metrics: {
      totalDoctors,
      totalPatients,
      totalAppointments,
      activeQueues,
      completedToday
    },
    specializationReport,
    dailyConsultations: dailyConsultationsData,
    logs: recentLogs
  });
});

// Admin CRUDS: DOCTORS
apiRouter.get("/admin/doctors", (req, res) => {
  res.status(200).json({ doctors: db.doctors });
});

apiRouter.post("/admin/doctors", (req, res) => {
  const { name, specialization, experience, availability } = req.body;
  if (!name || !specialization || !experience || !availability) {
    return res.status(400).json({ error: "All doctor fields are required" });
  }

  const doctor_id = "doc_" + Math.random().toString(36).substr(2, 9);
  const newDoctor: db.Doctor = {
    doctor_id,
    name,
    specialization,
    experience: parseInt(experience),
    availability,
    status: "Active"
  };

  db.doctors.push(newDoctor);
  res.status(201).json({ message: "Doctor added successfully", doctor: newDoctor });
});

apiRouter.put("/admin/doctors/:id", (req, res) => {
  const { id } = req.params;
  const { name, specialization, experience, availability } = req.body;
  
  const idx = db.doctors.findIndex(d => d.doctor_id === id);
  if (idx !== -1) {
    if (name) db.doctors[idx].name = name;
    if (specialization) db.doctors[idx].specialization = specialization;
    if (experience) db.doctors[idx].experience = parseInt(experience);
    if (availability) db.doctors[idx].availability = availability;
    
    return res.status(200).json({ message: "Doctor details updated", doctor: db.doctors[idx] });
  }
  res.status(404).json({ error: "Doctor not found" });
});

apiRouter.delete("/admin/doctors/:id", (req, res) => {
  const { id } = req.params;
  const idx = db.doctors.findIndex(d => d.doctor_id === id);
  if (idx !== -1) {
    db.doctors.splice(idx, 1);
    return res.status(200).json({ message: "Doctor removed from registry" });
  }
  res.status(404).json({ error: "Doctor not found" });
});

// Admin CRUDS: PATIENTS
apiRouter.get("/admin/patients", (req, res) => {
  res.status(200).json({ patients: db.patients });
});

apiRouter.delete("/admin/patients/:id", (req, res) => {
  const { id } = req.params;
  const idx = db.patients.findIndex(p => p.patient_id === id);
  if (idx !== -1) {
    db.patients.splice(idx, 1);
    return res.status(200).json({ message: "Patient file removed" });
  }
  res.status(404).json({ error: "Patient not found" });
});

// Admin CRUDS: APPOINTMENTS
apiRouter.get("/admin/appointments", (req, res) => {
  const list = db.appointments.map(a => {
    const doctor = db.doctors.find(d => d.doctor_id === a.doctor_id);
    const patient = db.patients.find(p => p.patient_id === a.patient_id);
    const queue = db.queues.find(q => q.appointment_id === a.appointment_id);
    return {
      ...a,
      doctorName: doctor ? doctor.name : "Unknown Doctor",
      patientName: patient ? patient.name : "Deleted Patient",
      queueNumber: queue ? queue.queue_number : "None",
      queueStatus: queue ? queue.queue_status : "None"
    };
  });
  res.status(200).json({ appointments: list });
});

apiRouter.put("/admin/appointments/:id", (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const apt = db.appointments.find(a => a.appointment_id === id);
  if (!apt) {
    return res.status(404).json({ error: "Appointment not found" });
  }

  apt.status = status;
  
  // Keep queue item status synced
  const queueEntry = db.queues.find(q => q.appointment_id === id);
  if (queueEntry) {
    if (status === "Completed") queueEntry.queue_status = "Completed";
    if (status === "Cancelled") queueEntry.queue_status = "Skipped";
    if (status === "In Consultation") queueEntry.queue_status = "Active";
    if (status === "Waiting") queueEntry.queue_status = "Waiting";
  }

  // Recalculate doctor queues
  db.recalculateQueueTimes(apt.doctor_id);

  res.status(200).json({ message: "Appointment updated successfully", appointment: apt });
});

apiRouter.delete("/admin/appointments/:id", (req, res) => {
  const { id } = req.params;
  const aptIdx = db.appointments.findIndex(a => a.appointment_id === id);
  if (aptIdx !== -1) {
    const apt = db.appointments[aptIdx];
    db.appointments.splice(aptIdx, 1);
    
    // Remove queue as well
    const qIdx = db.queues.findIndex(q => q.appointment_id === id);
    if (qIdx !== -1) {
      db.queues.splice(qIdx, 1);
    }
    
    db.recalculateQueueTimes(apt.doctor_id);
    return res.status(200).json({ message: "Appointment deleted" });
  }
  res.status(404).json({ error: "Appointment not found" });
});

export default apiRouter;
