/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  Stethoscope,
  Users,
  Calendar,
  Activity,
  Clock,
  Clipboard,
  Plus,
  Search,
  Sparkles,
  TrendingUp,
  LogOut,
  CheckCircle2,
  Trash2,
  Heart,
  Info,
  ShieldAlert,
  Check,
  MapPin,
  Award,
  AlertCircle,
  Filter,
  ArrowRight,
  User,
  Lock,
  PlusCircle,
  ChevronRight,
  Smile,
  Pill,
  FileText,
  HeartPulse
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell
} from "recharts";

// TypeScript Interfaces for Sristi Healthcare
interface Patient {
  patient_id: string;
  name: string;
  email: string;
  phone: string;
  age: number;
  gender: string;
  medicalHistory: string[];
  created_at: string;
}

interface Doctor {
  doctor_id: string;
  name: string;
  specialization: string;
  experience: number;
  availability: string;
  status: "Active" | "Offline";
  avatar: string;
}

interface Appointment {
  appointment_id: string;
  patient_id: string;
  doctor_id: string;
  appointment_date: string;
  appointment_time: string;
  status: "Waiting" | "In Consultation" | "Completed" | "Cancelled";
}

interface QueueEntry {
  queue_id: string;
  appointment_id: string;
  queue_number: string;
  queue_status: "Waiting" | "Active" | "Completed" | "Skipped";
  estimated_wait_time: number; // minutes
  created_at: string;
}

interface SystemNotification {
  id: string;
  patient_id: string;
  message: string;
  timestamp: string;
  type: "info" | "warning" | "success";
}

interface Prescription {
  id: string;
  patient_id: string;
  doctor_name: string;
  doctor_specialization: string;
  date: string;
  conditions: string;
  medications: string;
  notes: string;
}

interface VitalsLog {
  id: string;
  patient_id: string;
  timestamp: string;
  systolic: number;
  diastolic: number;
  heartRate: number;
  weightKb?: number;
  symptoms: string;
}

// Pre-seeded high quality medical data for Sristi Healthcare
const initialPatients: Patient[] = [
  {
    patient_id: "pat_1",
    name: "John Carter",
    email: "john.carter@example.com",
    phone: "123-456-7890",
    age: 38,
    gender: "Male",
    medicalHistory: ["Essential Hypertension (2024)", "Mild seasonal asthma", "Penicillin allergy"],
    created_at: "2026-05-10T10:00:00Z"
  },
  {
    patient_id: "pat_2",
    name: "Alice Vance",
    email: "alice.vance@example.com",
    phone: "234-567-8901",
    age: 29,
    gender: "Female",
    medicalHistory: ["None reported"],
    created_at: "2026-06-01T14:30:00Z"
  },
  {
    patient_id: "pat_3",
    name: "Robert Miller",
    email: "robert.miller@example.com",
    phone: "345-678-9012",
    age: 52,
    gender: "Male",
    medicalHistory: ["Type 2 Diabetes mellitus (2022)", "Elevated LDL cholesterol"],
    created_at: "2026-06-12T09:15:00Z"
  }
];

const initialDoctors: Doctor[] = [
  {
    doctor_id: "doc_1",
    name: "Dr. Sarah Jenkins",
    specialization: "Cardiology",
    experience: 12,
    availability: "9:00 AM - 3:00 PM",
    status: "Active",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah"
  },
  {
    doctor_id: "doc_2",
    name: "Dr. Robert Chen",
    specialization: "Pediatrics",
    experience: 8,
    availability: "10:00 AM - 5:00 PM",
    status: "Active",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Robert"
  },
  {
    doctor_id: "doc_3",
    name: "Dr. Elena Rostova",
    specialization: "Dermatology",
    experience: 15,
    availability: "8:00 AM - 2:00 PM",
    status: "Active",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Elena"
  },
  {
    doctor_id: "doc_4",
    name: "Dr. Marcus Vance",
    specialization: "General Medicine",
    experience: 10,
    availability: "9:00 AM - 5:00 PM",
    status: "Active",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Marcus"
  }
];

const initialAppointments: Appointment[] = [
  {
    appointment_id: "apt_1",
    patient_id: "pat_1",
    doctor_id: "doc_1",
    appointment_date: "2026-06-16",
    appointment_time: "10:00 AM",
    status: "In Consultation"
  },
  {
    appointment_id: "apt_2",
    patient_id: "pat_2",
    doctor_id: "doc_1",
    appointment_date: "2026-06-16",
    appointment_time: "10:30 AM",
    status: "Waiting"
  },
  {
    appointment_id: "apt_3",
    patient_id: "pat_3",
    doctor_id: "doc_2",
    appointment_date: "2026-06-16",
    appointment_time: "11:00 AM",
    status: "Waiting"
  }
];

const initialQueues: QueueEntry[] = [
  {
    queue_id: "q_1",
    appointment_id: "apt_1",
    queue_number: "CARD-101",
    queue_status: "Active",
    estimated_wait_time: 0,
    created_at: "2026-06-16T09:00:00Z"
  },
  {
    queue_id: "q_2",
    appointment_id: "apt_2",
    queue_number: "CARD-102",
    queue_status: "Waiting",
    estimated_wait_time: 15,
    created_at: "2026-06-16T09:12:00Z"
  },
  {
    queue_id: "q_3",
    appointment_id: "apt_3",
    queue_number: "PEDI-101",
    queue_status: "Waiting",
    estimated_wait_time: 15,
    created_at: "2026-06-16T09:15:00Z"
  }
];

const initialNotifications: SystemNotification[] = [
  {
    id: "not_1",
    patient_id: "pat_1",
    message: "Welcome to Sristi Healthcare. Your consultation with Dr. Sarah Jenkins has started.",
    timestamp: "2026-06-16T09:00:20Z",
    type: "success"
  },
  {
    id: "not_2",
    patient_id: "pat_2",
    message: "Appointment confirmed with Dr. Sarah Jenkins. You are #2 in the Cardiology Live Queue.",
    timestamp: "2026-06-16T09:12:00Z",
    type: "info"
  }
];

const initialPrescriptions: Prescription[] = [
  {
    id: "tx_1",
    patient_id: "pat_1",
    doctor_name: "Dr. Sarah Jenkins",
    doctor_specialization: "Cardiology",
    date: "2026-06-15",
    conditions: "Primary Hypertension (BP: 142/90)",
    medications: "Lisinopril 10mg once daily in the morning",
    notes: "Please track morning blood pressure daily. Maintain high hydration and minor sodium restriction."
  }
];

const initialVitals: VitalsLog[] = [
  {
    id: "vit_1",
    patient_id: "pat_1",
    timestamp: "2026-06-16T09:05:00Z",
    systolic: 138,
    diastolic: 88,
    heartRate: 74,
    weightKb: 78,
    symptoms: "Slight tightness in shoulders, no chest pain"
  },
  {
    id: "vit_2",
    patient_id: "pat_3",
    timestamp: "2026-06-16T08:30:00Z",
    systolic: 126,
    diastolic: 80,
    heartRate: 68,
    weightKb: 84,
    symptoms: "Feeling normal, routine diabetic scan"
  }
];

export default function App() {
  // Navigation Role toggles: "home" | "patient" | "doctor" | "admin"
  const [activeRole, setActiveRole] = useState<"home" | "patient" | "doctor" | "admin">("home");

  // Load state from local storage or pre-seeded fallbacks
  const [patients, setPatients] = useState<Patient[]>(() => {
    const saved = localStorage.getItem("sristi_patients");
    return saved ? JSON.parse(saved) : initialPatients;
  });

  const [doctors, setDoctors] = useState<Doctor[]>(() => {
    const saved = localStorage.getItem("sristi_doctors");
    return saved ? JSON.parse(saved) : initialDoctors;
  });

  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    const saved = localStorage.getItem("sristi_appointments");
    return saved ? JSON.parse(saved) : initialAppointments;
  });

  const [queues, setQueues] = useState<QueueEntry[]>(() => {
    const saved = localStorage.getItem("sristi_queues");
    return saved ? JSON.parse(saved) : initialQueues;
  });

  const [notifications, setNotifications] = useState<SystemNotification[]>(() => {
    const saved = localStorage.getItem("sristi_notifications");
    return saved ? JSON.parse(saved) : initialNotifications;
  });

  const [prescriptions, setPrescriptions] = useState<Prescription[]>(() => {
    const saved = localStorage.getItem("sristi_prescriptions");
    return saved ? JSON.parse(saved) : initialPrescriptions;
  });

  const [vitals, setVitals] = useState<VitalsLog[]>(() => {
    const saved = localStorage.getItem("sristi_vitals");
    return saved ? JSON.parse(saved) : initialVitals;
  });

  // Highlight profiles selectors
  const [selectedPatientId, setSelectedPatientId] = useState<string>("pat_2"); // Default to Alice Vance
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>("doc_1");   // Default to Dr. Sarah Jenkins

  // Client scheduler variables
  const [selectedSpecialtyFilter, setSelectedSpecialtyFilter] = useState<string>("All");
  const [bookingDocId, setBookingDocId] = useState<string>("");
  const [bookingDate, setBookingDate] = useState<string>("2026-06-16");
  const [bookingTime, setBookingTime] = useState<string>("11:30 AM");

  // Hospital Registry forms inputs
  const [regName, setRegName] = useState<string>("");
  const [regEmail, setRegEmail] = useState<string>("");
  const [regPhone, setRegPhone] = useState<string>("");
  const [regAge, setRegAge] = useState<number>(25);
  const [regGender, setRegGender] = useState<string>("Female");

  // Patient Log Vitals input state
  const [vitalSystolic, setVitalSystolic] = useState<number>(120);
  const [vitalDiastolic, setVitalDiastolic] = useState<number>(80);
  const [vitalHeartRate, setVitalHeartRate] = useState<number>(72);
  const [vitalWeight, setVitalWeight] = useState<number>(70);
  const [vitalSymptoms, setVitalSymptoms] = useState<string>("");

  // Doctor Prescription Pad input state
  const [prescConditions, setPrescConditions] = useState<string>("");
  const [prescMedications, setPrescMedications] = useState<string>("");
  const [prescNotes, setPrescNotes] = useState<string>("");

  // Admin New Doctor input state
  const [newDocName, setNewDocName] = useState<string>("");
  const [newDocSpec, setNewDocSpec] = useState<string>("Cardiology");
  const [newDocExp, setNewDocExp] = useState<number>(10);
  const [newDocAvail, setNewDocAvail] = useState<string>("9:00 AM - 5:00 PM");

  // AI Intake System States
  const [diagnosticSymptomInput, setDiagnosticSymptomInput] = useState<string>("");
  const [aiDiagnosticResult, setAiDiagnosticResult] = useState<any>(null);
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);
  const [aiAssistantSummary, setAiAssistantSummary] = useState<string>("");

  // Toast dynamic notification channel
  const [appAlert, setAppAlert] = useState<{ message: string; type: "success" | "info" | "warning" } | null>(null);

  // Sync state to LocalStorage
  useEffect(() => {
    localStorage.setItem("sristi_patients", JSON.stringify(patients));
    localStorage.setItem("sristi_doctors", JSON.stringify(doctors));
    localStorage.setItem("sristi_appointments", JSON.stringify(appointments));
    localStorage.setItem("sristi_queues", JSON.stringify(queues));
    localStorage.setItem("sristi_notifications", JSON.stringify(notifications));
    localStorage.setItem("sristi_prescriptions", JSON.stringify(prescriptions));
    localStorage.setItem("sristi_vitals", JSON.stringify(vitals));
  }, [patients, doctors, appointments, queues, notifications, prescriptions, vitals]);

  // Alert handler wrapper
  const triggerAlert = (message: string, type: "success" | "info" | "warning" = "success") => {
    setAppAlert({ message, type });
    setTimeout(() => {
      setAppAlert(null);
    }, 4000);
  };

  // Notification system logger
  const pushNotification = (patientId: string, message: string, type: "info" | "warning" | "success" = "info") => {
    const newNot: SystemNotification = {
      id: "not_" + Math.random().toString(36).substring(2, 9),
      patient_id: patientId,
      message,
      timestamp: new Date().toISOString(),
      type
    };
    setNotifications(prev => [newNot, ...prev]);
  };

  // Dynamic Live Queue Position Calculator
  const recalculateQueueTimes = (docId: string, currentAppointments: Appointment[], currentQueues: QueueEntry[]) => {
    const docApts = currentAppointments.filter(
      a => a.doctor_id === docId && a.appointment_date === "2026-06-16"
    );
    const activeAptIds = docApts.map(a => a.appointment_id);

    // Filter queue entries corresponding to today's appointments, sorted by registration/creation time
    const doctorQueues = currentQueues
      .filter(q => activeAptIds.includes(q.appointment_id))
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

    let waitingIndex = 0;
    const updatedQueues = currentQueues.map(q => {
      if (!activeAptIds.includes(q.appointment_id)) return q;

      const idxInDocQueue = doctorQueues.findIndex(dq => dq.queue_id === q.queue_id);
      if (idxInDocQueue === -1) return q;

      const docQueueEntry = doctorQueues[idxInDocQueue];
      const updatedStatus = docQueueEntry.queue_status;
      let estWait = 0;

      if (updatedStatus === "Active") {
        estWait = 0;
      } else if (updatedStatus === "Waiting") {
        const waitingsAhead = doctorQueues
          .slice(0, idxInDocQueue)
          .filter(dq => dq.queue_status === "Waiting").length;
        estWait = (waitingsAhead + 1) * 15;
      }

      return {
        ...q,
        estimated_wait_time: estWait
      };
    });

    return updatedQueues;
  };

  // Handle Booking Appointment
  const handleBookAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingDocId) {
      triggerAlert("Please select a doctor to schedule your consultation.", "warning");
      return;
    }

    const aptId = "apt_" + Math.random().toString(36).substring(2, 9);
    const newAppointment: Appointment = {
      appointment_id: aptId,
      patient_id: selectedPatientId,
      doctor_id: bookingDocId,
      appointment_date: bookingDate,
      appointment_time: bookingTime,
      status: "Waiting"
    };

    const targetDoc = doctors.find(d => d.doctor_id === bookingDocId);
    let updatedAppointments = [...appointments, newAppointment];
    let updatedQueues = [...queues];

    if (bookingDate === "2026-06-16") {
      const specPrefix = targetDoc ? targetDoc.specialization.substring(0, 4).toUpperCase() : "MEDI";
      const totalTodayForDoc = updatedAppointments.filter(
        a => a.doctor_id === bookingDocId && a.appointment_date === "2026-06-16"
      ).length;

      const queueNumber = `${specPrefix}-${100 + totalTodayForDoc}`;
      const qId = "q_" + Math.random().toString(36).substring(2, 9);

      const newQ: QueueEntry = {
        queue_id: qId,
        appointment_id: aptId,
        queue_number: queueNumber,
        queue_status: "Waiting",
        estimated_wait_time: 15,
        created_at: new Date().toISOString()
      };

      updatedQueues.push(newQ);
      updatedQueues = recalculateQueueTimes(bookingDocId, updatedAppointments, updatedQueues);
      setQueues(updatedQueues);

      const updatedLatestQ = updatedQueues.find(q => q.queue_id === qId);
      const estWait = updatedLatestQ ? updatedLatestQ.estimated_wait_time : 15;

      pushNotification(
        selectedPatientId,
        `Appointment booked successfully with ${targetDoc?.name}. Ticket: ${queueNumber}. Est. Wait: ${estWait} mins.`,
        "success"
      );
      triggerAlert(`Appointment Booked successfully! Live Queue Ticket: ${queueNumber}`, "success");
    } else {
      pushNotification(
        selectedPatientId,
        `Appointment scheduled with ${targetDoc?.name} for ${bookingDate} at ${bookingTime}.`,
        "info"
      );
      triggerAlert(`Future Appointment Scheduled successfully on ${bookingDate}!`, "success");
    }

    setAppointments(updatedAppointments);
    setBookingDocId("");
  };

  // Handle Patient Registration
  const handleRegisterPatient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName || !regEmail) {
      triggerAlert("Name and Email are required to register a patient.", "warning");
      return;
    }

    const newPatId = "pat_" + Math.random().toString(36).substring(2, 9);
    const newPatient: Patient = {
      patient_id: newPatId,
      name: regName,
      email: regEmail,
      phone: regPhone || "N/A",
      age: Number(regAge),
      gender: regGender,
      medicalHistory: ["Patient folder created. No historical records recorded."],
      created_at: new Date().toISOString()
    };

    setPatients(prev => [...prev, newPatient]);
    setSelectedPatientId(newPatId);

    pushNotification(newPatId, `Welcome to Sristi Healthcare Sanctuary, ${regName}!`, "success");
    triggerAlert(`Successfully registered and logged into ${regName}'s profile!`, "success");

    // Clear register inputs
    setRegName("");
    setRegEmail("");
    setRegPhone("");
  };

  // Handle Patient Vitals Submission
  const handleLogVitals = (e: React.FormEvent) => {
    e.preventDefault();
    const newVitId = "vit_" + Math.random().toString(36).substring(2, 9);
    const newVital: VitalsLog = {
      id: newVitId,
      patient_id: selectedPatientId,
      timestamp: new Date().toISOString(),
      systolic: Number(vitalSystolic),
      diastolic: Number(vitalDiastolic),
      heartRate: Number(vitalHeartRate),
      weightKb: Number(vitalWeight),
      symptoms: vitalSymptoms || "No symptoms logged."
    };

    setVitals(prev => [newVital, ...prev]);
    pushNotification(selectedPatientId, "Logged new vitals diagnostic metrics info.", "info");
    triggerAlert("Vitals logged successfully. Available in clinician's consulting terminal.", "success");

    setVitalSymptoms("");
  };

  // Doctor Action: Call Next Patient (FIFO)
  const handleStartNextConsultation = (docId: string) => {
    const docApts = appointments.filter(
      a => a.doctor_id === docId && a.appointment_date === "2026-06-16"
    );
    const activeAptIds = docApts.map(a => a.appointment_id);

    let updatedQueues = [...queues];
    let updatedAppointments = [...appointments];

    // Mark current active patient completed
    const currentActiveQ = updatedQueues.find(
      q => activeAptIds.includes(q.appointment_id) && q.queue_status === "Active"
    );

    if (currentActiveQ) {
      currentActiveQ.queue_status = "Completed";
      const aptToComplete = updatedAppointments.find(a => a.appointment_id === currentActiveQ.appointment_id);
      if (aptToComplete) {
        aptToComplete.status = "Completed";
        pushNotification(aptToComplete.patient_id, "Your medical consultation session has ended.", "success");
      }
    }

    // Call immediate next waiting patient
    const sortedWaiting = updatedQueues
      .filter(q => activeAptIds.includes(q.appointment_id) && q.queue_status === "Waiting")
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

    if (sortedWaiting.length > 0) {
      const nextInLine = sortedWaiting[0];
      nextInLine.queue_status = "Active";

      const nextApt = updatedAppointments.find(a => a.appointment_id === nextInLine.appointment_id);
      if (nextApt) {
        nextApt.status = "In Consultation";
        pushNotification(nextApt.patient_id, `${doctors.find(d => d.doctor_id === docId)?.name} is ready for you in Consultation Suite A2.`, "success");

        // Prepare next in line to standby
        const standbyEntry = sortedWaiting[1];
        if (standbyEntry) {
          const standbyApt = updatedAppointments.find(a => a.appointment_id === standbyEntry.appointment_id);
          if (standbyApt) {
            pushNotification(standbyApt.patient_id, `Prepare standby: You are next in line (${standbyEntry.queue_number}).`, "warning");
          }
        }
      }
      triggerAlert(`Calling ${nextInLine.queue_number} into clinical chambers!`, "success");
    } else {
      triggerAlert("No patient is currently waiting in your live schedule list.", "info");
    }

    updatedQueues = recalculateQueueTimes(docId, updatedAppointments, updatedQueues);
    setQueues(updatedQueues);
    setAppointments(updatedAppointments);
    setAiAssistantSummary("");

    // Clear presc fields for next patient
    setPrescConditions("");
    setPrescMedications("");
    setPrescNotes("");
  };

  // Doctor Action: Finish / Complete Current Consultation
  const handleCompleteCurrentConsultation = (docId: string) => {
    const docApts = appointments.filter(
      a => a.doctor_id === docId && a.appointment_date === "2026-06-16"
    );
    const activeAptIds = docApts.map(a => a.appointment_id);

    let updatedQueues = [...queues];
    let updatedAppointments = [...appointments];

    const currentActiveQ = updatedQueues.find(
      q => activeAptIds.includes(q.appointment_id) && q.queue_status === "Active"
    );

    if (!currentActiveQ) {
      triggerAlert("No active consultation is currently in progress.", "warning");
      return;
    }

    currentActiveQ.queue_status = "Completed";
    const aptToComplete = updatedAppointments.find(a => a.appointment_id === currentActiveQ.appointment_id);
    if (aptToComplete) {
      aptToComplete.status = "Completed";
      pushNotification(aptToComplete.patient_id, "Medical visit completed. Staying healthy is a collaborative effort!", "success");

      // Save custom prescription if provided
      if (prescConditions || prescMedications) {
        const docObj = doctors.find(d => d.doctor_id === docId);
        const newPrescription: Prescription = {
          id: "tx_" + Math.random().toString(36).substring(2, 9),
          patient_id: aptToComplete.patient_id,
          doctor_name: docObj?.name || "Consulting Clinician",
          doctor_specialization: docObj?.specialization || "General",
          date: "2026-06-16",
          conditions: prescConditions || "General Followup Diagnostics",
          medications: prescMedications || "Prescribed general rest and lifestyle hygiene guidelines",
          notes: prescNotes || "Ensure optimal hydration levels."
        };

        setPrescriptions(prev => [newPrescription, ...prev]);
        pushNotification(aptToComplete.patient_id, `New prescription issued of: ${newPrescription.conditions}`, "success");
      }
    }

    // Roll immediate next patient in line
    const sortedWaiting = updatedQueues
      .filter(q => activeAptIds.includes(q.appointment_id) && q.queue_status === "Waiting")
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

    if (sortedWaiting.length > 0) {
      const nextUp = sortedWaiting[0];
      nextUp.queue_status = "Active";
      const nextApt = updatedAppointments.find(a => a.appointment_id === nextUp.appointment_id);
      if (nextApt) {
        nextApt.status = "In Consultation";
        pushNotification(nextApt.patient_id, "Your consultation has started. Please proceed inside.", "success");
      }
    }

    updatedQueues = recalculateQueueTimes(docId, updatedAppointments, updatedQueues);
    setQueues(updatedQueues);
    setAppointments(updatedAppointments);
    triggerAlert("Consultation archived as completed. Queue advanced.", "success");
    setAiAssistantSummary("");

    // Reset doctor fields
    setPrescConditions("");
    setPrescMedications("");
    setPrescNotes("");
  };

  // Doctor Action: Prescribe & Note Writer Directly (Independent of Call queue)
  const handleSavePrescription = (e: React.FormEvent, activePatId: string) => {
    e.preventDefault();
    if (!prescConditions || !prescMedications) {
      triggerAlert("Please enter diagnosis and medicine instructions.", "warning");
      return;
    }

    const docObj = doctors.find(d => d.doctor_id === selectedDoctorId);
    const newPrescription: Prescription = {
      id: "tx_" + Math.random().toString(36).substring(2, 9),
      patient_id: activePatId,
      doctor_name: docObj?.name || "Consulting Clinician",
      doctor_specialization: docObj?.specialization || "General",
      date: "2026-06-16",
      conditions: prescConditions,
      medications: prescMedications,
      notes: prescNotes || "Maintain routine clinical checkups."
    };

    setPrescriptions(prev => [newPrescription, ...prev]);
    pushNotification(activePatId, `New prescription added: ${prescConditions}`, "success");
    triggerAlert(`Prescription recorded successfully in Patient's files!`, "success");

    setPrescConditions("");
    setPrescMedications("");
    setPrescNotes("");
  };

  // Doctor Action: Skip Patient / Mark Absent
  const handleSkipPatient = (docId: string) => {
    const docApts = appointments.filter(
      a => a.doctor_id === docId && a.appointment_date === "2026-06-16"
    );
    const activeAptIds = docApts.map(a => a.appointment_id);

    let updatedQueues = [...queues];
    let updatedAppointments = [...appointments];

    const currentActiveQ = updatedQueues.find(
      q => activeAptIds.includes(q.appointment_id) && q.queue_status === "Active"
    );

    if (currentActiveQ) {
      currentActiveQ.queue_status = "Skipped";
      const aptToSkip = updatedAppointments.find(a => a.appointment_id === currentActiveQ.appointment_id);
      if (aptToSkip) {
        aptToSkip.status = "Cancelled";
        pushNotification(aptToSkip.patient_id, "You were marked absent in your live call. Please register with front administrator.", "warning");
      }
      triggerAlert(`Skipped active patient ticket ${currentActiveQ.queue_number}`, "warning");
    } else {
      const sortedWaiting = updatedQueues
        .filter(q => activeAptIds.includes(q.appointment_id) && q.queue_status === "Waiting")
        .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

      if (sortedWaiting.length > 0) {
        const firstWaiting = sortedWaiting[0];
        firstWaiting.queue_status = "Skipped";
        const aptToSkip = updatedAppointments.find(a => a.appointment_id === firstWaiting.appointment_id);
        if (aptToSkip) {
          aptToSkip.status = "Cancelled";
          pushNotification(aptToSkip.patient_id, "Appointment marked absent. Standard cancellation record applied.", "warning");
        }
        triggerAlert(`Marked ticket ${firstWaiting.queue_number} absent/cancelled.`, "warning");
      } else {
        triggerAlert("No patients on waitlist or in consultation to skip.", "info");
        return;
      }
    }

    // Fall into the next waiting patient automatically
    const remainingWaiting = updatedQueues
      .filter(q => activeAptIds.includes(q.appointment_id) && q.queue_status === "Waiting")
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

    if (remainingWaiting.length > 0) {
      const nextUp = remainingWaiting[0];
      nextUp.queue_status = "Active";
      const nextApt = updatedAppointments.find(a => a.appointment_id === nextUp.appointment_id);
      if (nextApt) {
        nextApt.status = "In Consultation";
        pushNotification(nextApt.patient_id, "You are called! Enter Consultation Suite A2.", "success");
      }
    }

    updatedQueues = recalculateQueueTimes(docId, updatedAppointments, updatedQueues);
    setQueues(updatedQueues);
    setAppointments(updatedAppointments);
    setAiAssistantSummary("");
  };

  // Admin Action: Add New Doctor
  const handleAddDoctor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocName) {
      triggerAlert("Please fill out doctor practitioner name.", "warning");
      return;
    }

    const newDocId = "doc_" + Math.random().toString(36).substring(2, 9);
    const newDoc: Doctor = {
      doctor_id: newDocId,
      name: newDocName,
      specialization: newDocSpec,
      experience: Number(newDocExp),
      availability: newDocAvail,
      status: "Active",
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${newDocName.replace(/\s+/g, '')}`
    };

    setDoctors(prev => [...prev, newDoc]);
    triggerAlert(`Successfully registered ${newDocName} to clinical directory!`, "success");
    setNewDocName("");
  };

  // Admin Action: De-register Doctor
  const handleRemoveDoctor = (docId: string) => {
    setDoctors(prev => prev.filter(d => d.doctor_id !== docId));
    triggerAlert("Doctor records successfully purged/de-listed.", "info");
  };

  // Admin Action: purge Patient
  const handleRemovePatient = (patId: string) => {
    setPatients(prev => prev.filter(p => p.patient_id !== patId));
    triggerAlert("Patient folder successfully deleted.", "info");
  };

  // Admin Action: Manual appointments overrides
  const handleUpdateAptStatus = (aptId: string, newStatus: any) => {
    const updatedApts = appointments.map(a => {
      if (a.appointment_id === aptId) {
        return { ...a, status: newStatus };
      }
      return a;
    });

    const updatedQueues = queues.map(q => {
      if (q.appointment_id === aptId) {
        let qStat: any = "Waiting";
        if (newStatus === "Completed") qStat = "Completed";
        if (newStatus === "Cancelled") qStat = "Skipped";
        if (newStatus === "In Consultation") qStat = "Active";
        return { ...q, queue_status: qStat };
      }
      return q;
    });

    setAppointments(updatedApts);
    setQueues(updatedQueues);
    triggerAlert("Appointment status successfully modified manually by Administrator.", "success");
  };

  // Admin Action: Delete general appointment
  const handleDeleteAppointment = (aptId: string) => {
    setAppointments(prev => prev.filter(a => a.appointment_id !== aptId));
    setQueues(prev => prev.filter(q => q.appointment_id !== aptId));
    triggerAlert("Selected appointment entry deleted.", "info");
  };

  // AI Diagnostic Prechecker / Symptom Checker Simulator
  const handleRunDiagnostic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!diagnosticSymptomInput) {
      triggerAlert("Please enter physical complaints descriptions.", "warning");
      return;
    }

    setIsAiLoading(true);
    setTimeout(() => {
      const inputLower = diagnosticSymptomInput.toLowerCase();
      let department = "General Medicine";
      let urgency = "Standard Specialist Care";
      let advice = "Schedule routine diagnostics with an internal physician to check broad metabolic profiles.";

      if (inputLower.includes("chest") || inputLower.includes("heart") || inputLower.includes("cardio") || inputLower.includes("palpit") || inputLower.includes("breath")) {
        department = "Cardiology";
        urgency = "HIGH PRIORITY ADVISORY";
        advice = "Intense discomfort implies prospective cardiac triggers. Cease active exercises immediately. Electrocardiographical analysis strongly advised.";
      } else if (inputLower.includes("skin") || inputLower.includes("rash") || inputLower.includes("acne") || inputLower.includes("eczema") || inputLower.includes("itch")) {
        department = "Dermatology";
        urgency = "Standard Care Specialist";
        advice = "Identify allergic contact triggers. Avoid hot bathing, minimize scratching, study any dermal expansion paths.";
      } else if (inputLower.includes("child") || inputLower.includes("infant") || inputLower.includes("baby") || inputLower.includes("pediatr") || inputLower.includes("toddler")) {
        department = "Pediatrics";
        urgency = "Moderate Priority";
        advice = "We highly advise direct, non-delayed physical assessments for younger children. Log body temperature metrics hourly.";
      }

      setAiDiagnosticResult({
        symptom: diagnosticSymptomInput,
        matchedDept: department,
        priority: urgency,
        recommendation: advice,
        timestamp: new Date().toLocaleTimeString()
      });

      setIsAiLoading(false);
      setDiagnosticSymptomInput("");
    }, 1000);
  };

  // AI Medical Summary assistant
  const handleTriggerAISummary = (patient: Patient) => {
    setIsAiLoading(true);
    setAiAssistantSummary("");

    setTimeout(() => {
      const focusCondition = patient.name === "John Carter"
        ? "Cardiovascular Hypertension Care Plan"
        : patient.name === "Robert Miller"
        ? "Glycemic Index & Type 2 Diabetes Prevention"
        : "Standard Epidemiological Diagnostics & Wellness Triage";

      const clinicalSteps = patient.name === "John Carter"
        ? [
            "Cross-verify the latest systolic/diastolic vital logs in patient folder (average 138/88 mmHg).",
            "Examine Lisinopril medication compliance. Check for complaints of dry therapeutic cough.",
            "Assess lifestyle cardiovascular risks: minor salt diet, target exercises, cholesterol stats."
          ]
        : patient.name === "Robert Miller"
        ? [
            "Evaluate glycemic control guidelines and check current HbA1c test timelines.",
            "Perform peripheral lower limb neuropathy evaluation (monofilament sensitivity check).",
            "Consult on dietary limits, diabetes self-management guides, and lipid balancing."
          ]
        : [
            "Analyze current patient health tracking logs and recent physical activity parameters.",
            "Evaluate adult immunization checklists (Tetanus-Diphtheria, Influenza, Hep-B).",
            "Check generalized dietary and blood volume metabolic trackers."
          ];

      const template = `=== SRISTI CLINICAL AI GUIDELINE REPORT ===
Patient Focus: ${patient.name} | Age ${patient.age} | Gender ${patient.gender}
Assessed Target Path: ${focusCondition}

[CLINICAL OBSERVATIONS]
Patient has pre-recorded health metrics logged. Past documented clinical file: "${patient.medicalHistory.join(", ")}".

[INTELLIGENT DIAGNOSTIC CHECKLIST]
${clinicalSteps.map((step, i) => `${i + 1}. [ ] ${step}`).join("\n")}

[LIFESTYLE & FOLLOW-UP REC]
- Retrack cardiovascular and glycemic habits within 45 days.
- Establish routine biometric tests log through patient dashboard portal.
`;

      setAiAssistantSummary(template);
      setIsAiLoading(false);
    }, 1200);
  };

  // Local helper arrays used for layout stats
  const activeQueuesCount = queues.filter(q => q.queue_status === "Waiting" || q.queue_status === "Active").length;
  const completedTodayCount = queues.filter(q => q.queue_status === "Completed").length;

  const currentPatientObj = patients.find(p => p.patient_id === selectedPatientId);
  const currentDoctorObj = doctors.find(d => d.doctor_id === selectedDoctorId);

  // Filter Doctor Active workspace queue
  const doctorTodayApts = appointments.filter(
    a => a.doctor_id === selectedDoctorId && a.appointment_date === "2026-06-16"
  );
  const docAptIds = doctorTodayApts.map(a => a.appointment_id);

  const docQueueEntries = queues
    .filter(q => docAptIds.includes(q.appointment_id))
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

  const activeConsultationQueue = docQueueEntries.find(q => q.queue_status === "Active");
  const doctorWaitingQueueList = docQueueEntries.filter(q => q.queue_status === "Waiting");
  const doctorCompletedQueueList = docQueueEntries.filter(
    q => q.queue_status === "Completed" || q.queue_status === "Skipped"
  );

  // Format Chart data
  const specializationDistribution = Object.keys(
    doctors.reduce((acc, doc) => {
      acc[doc.specialization] = (acc[doc.specialization] || 0) + 1;
      return acc;
    }, {} as any)
  ).map(spec => ({
    name: spec,
    value: doctors.filter(d => d.specialization === spec).length
  }));

  const consultationTrendsData = [
    { name: "09:00 AM", Consultations: 2 },
    { name: "10:00 AM", Consultations: 4 },
    { name: "11:00 AM", Consultations: activeQueuesCount + 1 },
    { name: "12:00 PM", Consultations: 3 },
    { name: "01:00 PM", Consultations: 5 },
    { name: "02:00 PM", Consultations: completedTodayCount + 3 }
  ];

  const CHART_COLORS = ["#4A634A", "#D98C70", "#2D3A2D", "#DCE7DC", "#F2F7F2"];

  return (
    <div id="sristi-body" className="min-h-screen bg-sand text-forest antialiased flex flex-col p-4 md:p-6 gap-6 relative pb-28">
      
      {/* Absolute Header Banner Alert */}
      {appAlert && (
        <div id="toast-banner" className={`fixed top-4 right-4 z-50 p-4 rounded-xl shadow-2xl border flex items-center gap-3 transition-transform duration-300 transform translate-y-0 ${
          appAlert.type === "success" 
            ? "bg-[#FAF7F2] border-sage-dark text-forest" 
            : "bg-white border-terracotta text-terracotta"
        }`}>
          <div className={`w-3 h-3 rounded-full ${appAlert.type === "success" ? "bg-sage-dark animate-ping" : "bg-terracotta animate-pulse"}`}></div>
          <span className="font-semibold text-xs tracking-wide">{appAlert.message}</span>
        </div>
      )}

      {/* Main Sristi Healthcare Brand Header */}
      <header id="app-header" className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white rounded-3xl p-5 md:p-6 shadow-sm border border-sage-medium gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-sage-dark rounded-2xl flex items-center justify-center shadow-inner">
            <HeartPulse className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl md:text-3xl font-black tracking-tight text-forest">Sristi Healthcare</h1>
              <span className="bg-sage-light text-sage-dark px-3 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-widest border border-sage-medium/30">Sanctuary</span>
            </div>
            <p className="text-xs md:text-sm text-sage-dark/80 font-medium">Smart Doctor Booking and Real-Time Interactive Patient Queue Control Panel</p>
          </div>
        </div>

        {/* Live Clinic Server Stats Monitor */}
        <div className="flex items-center gap-4 bg-sage-light/50 px-5 py-3 rounded-2xl border border-sage-medium w-full md:w-auto">
          <div className="flex flex-col">
            <span className="text-[9px] uppercase font-black text-sage-dark tracking-widest">Active Server Context</span>
            <span className="text-xs font-bold text-forest">June 16, 2026 • 11:45 AM</span>
          </div>
          <div className="h-8 w-px bg-sage-medium"></div>
          <div className="flex flex-col">
            <span className="text-[9px] uppercase font-black text-sage-dark tracking-widest">Queue Status</span>
            <span className="text-xs font-extrabold text-terracotta flex items-center gap-1.5 animate-pulse">
              <span className="w-2.5 h-2.5 rounded-full bg-terracotta inline-block"></span>
              {activeQueuesCount} Active Waiting List
            </span>
          </div>
        </div>
      </header>

      {/* Primary Responsive Workspace Layout */}
      <main className="flex-1 grid grid-cols-12 gap-6 items-start">
        
        {/* Left Interactive Panel Workspace (8 Cols on Desktop) */}
        <div className="col-span-12 lg:col-span-8 flex flex-col gap-6">
          
          {/* ======================================= */}
          {/* VIEWPORT 1: CLINICAL SERVICES PORTAL (HOME) */}
          {/* ======================================= */}
          {activeRole === "home" && (
            <div id="home-view" className="flex flex-col gap-6">
              
              {/* Branded Clinical Hero Card */}
              <div className="bg-white rounded-[2rem] p-8 border border-sage-medium relative overflow-hidden flex flex-col gap-3">
                <div className="absolute -top-12 -right-12 w-48 h-48 bg-sage-light rounded-full opacity-40 pointer-events-none"></div>
                <div className="absolute top-6 right-6 select-none">
                  <span className="bg-sage-light border border-sage-medium px-3.5 py-1.5 rounded-full flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-sage-dark animate-ping"></span>
                    <span className="text-[9px] font-black uppercase tracking-widest text-sage-dark">Live Consultation Facility</span>
                  </span>
                </div>

                <div className="max-w-xl">
                  <span className="text-[10px] font-extrabold text-terracotta uppercase tracking-[0.25em]">Sristi Clinical Services</span>
                  <h2 className="text-3xl md:text-4xl font-black text-forest mt-2 mb-3 leading-tight tracking-tight">Streamlining care delivery models with real-time queue synchronization</h2>
                  <p className="text-xs md:text-sm text-forest/75 leading-relaxed">
                    Sristi Healthcare leverages smart in-memory queues and clinical diagnostic assistants. Switch roles inside the workspace to simulate online appointment scheduling, clinic wait times, and direct physician medical consultations.
                  </p>
                </div>

                {/* Grid stats cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 pt-6 border-t border-dashed border-sage-medium select-none">
                  <div className="p-3.5 bg-sand rounded-2xl border border-sage-medium/50 text-center">
                    <p className="text-[9px] uppercase font-black text-sage-dark tracking-wider">Active Physicians</p>
                    <p className="text-xl font-black text-forest">{doctors.length}</p>
                  </div>
                  <div className="p-3.5 bg-sand rounded-2xl border border-sage-medium/50 text-center">
                    <p className="text-[9px] uppercase font-black text-sage-dark tracking-wider">Registered Patients</p>
                    <p className="text-xl font-black text-forest">{patients.length} Folders</p>
                  </div>
                  <div className="p-3.5 bg-sand rounded-2xl border border-sage-medium/50 text-center">
                    <p className="text-[9px] uppercase font-black text-sage-dark tracking-wider">Queue Standby</p>
                    <p className="text-xl font-black text-terracotta">{activeQueuesCount}</p>
                  </div>
                  <div className="p-3.5 bg-sand rounded-2xl border border-sage-medium/50 text-center">
                    <p className="text-[9px] uppercase font-black text-sage-dark tracking-wider">Completed Visits</p>
                    <p className="text-xl font-black text-sage-dark">{completedTodayCount} Today</p>
                  </div>
                </div>
              </div>

              {/* Specialization Clinics & Interactive Triage Assist */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Clinic Units card */}
                <div className="bg-white p-6 rounded-[2rem] border border-sage-medium">
                  <h3 className="text-base font-black text-forest mb-4 flex items-center gap-2">
                    <Award className="w-5 h-5 text-terracotta bg-terracotta/10 p-1 rounded-lg" /> Core Specialized Departments
                  </h3>
                  <div className="grid grid-cols-2 gap-3.5">
                    <div className="p-3.5 bg-sage-light/35 border border-sage-medium/50 rounded-2xl">
                      <p className="text-xs font-bold text-forest">Cardiology Unit</p>
                      <p className="text-[10px] text-sage-dark/80">Diagnostic heart care, arterial control.</p>
                    </div>
                    <div className="p-3.5 bg-sage-light/35 border border-sage-medium/50 rounded-2xl">
                      <p className="text-xs font-bold text-forest">Pediatrics Clinic</p>
                      <p className="text-[10px] text-sage-dark/80">Young infant diagnostics & child medicine.</p>
                    </div>
                    <div className="p-3.5 bg-sage-light/35 border border-sage-medium/50 rounded-2xl">
                      <p className="text-xs font-bold text-forest">Dermatology Unit</p>
                      <p className="text-[10px] text-sage-dark/80">Active skin scan, allergy diagnostics.</p>
                    </div>
                    <div className="p-3.5 bg-sage-light/35 border border-sage-medium/50 rounded-2xl">
                      <p className="text-xs font-bold text-forest">Internal Medicine</p>
                      <p className="text-[10px] text-sage-dark/80">Generalized diagnosis & preventative physicals.</p>
                    </div>
                  </div>
                </div>

                {/* Dynamic Patient Intake Triage Simulator */}
                <div className="bg-white p-6 rounded-[2rem] border border-sage-medium flex flex-col justify-between">
                  <div>
                    <h3 className="text-base font-black text-forest mb-1.5 flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-terracotta animate-pulse" /> AI Triage Smart Intake System
                    </h3>
                    <p className="text-xs text-sage-dark leading-relaxed mb-4">
                      Enter brief somatic symptoms to check predicted specialist routing & standard advisory guidelines instantly.
                    </p>

                    <form onSubmit={handleRunDiagnostic} className="flex gap-2">
                      <input
                        type="text"
                        value={diagnosticSymptomInput}
                        onChange={(e) => setDiagnosticSymptomInput(e.target.value)}
                        placeholder="e.g. skin rash, child dynamic fever, heart palpitations..."
                        className="flex-1 bg-sand border border-sage-medium px-3 py-2 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-sage-dark"
                      />
                      <button
                        type="submit"
                        className="bg-sage-dark text-white px-4 py-2 font-bold rounded-xl text-xs hover:bg-forest transition-colors shrink-0"
                      >
                        Triage
                      </button>
                    </form>
                  </div>

                  {aiDiagnosticResult ? (
                    <div className="bg-sage-light/50 p-3.5 rounded-2xl border border-sage-medium mt-3 text-xs flex flex-col gap-1.5 animate-fadeIn">
                      <div className="flex justify-between items-center bg-white px-2.5 py-1 rounded-lg border border-sage-medium/50">
                        <span className="font-bold text-[9px] text-[#4A634A] tracking-wider uppercase">Triage Unit: {aiDiagnosticResult.matchedDept}</span>
                        <span className="text-[8px] bg-terracotta/10 text-terracotta font-black tracking-widest px-2 py-0.5 rounded-full">{aiDiagnosticResult.priority}</span>
                      </div>
                      <p className="text-sage-dark italic leading-relaxed font-medium">"{aiDiagnosticResult.recommendation}"</p>
                    </div>
                  ) : (
                    <div className="text-center p-4 text-sage-dark/60 text-xs italic mt-3 border border-dashed border-sage-medium/50 rounded-2xl bg-sand/30">
                      Input your somatic triggers to verify specialized clinical routing directories.
                    </div>
                  )}
                </div>
              </div>

              {/* Sristi Doctor Practitioner Chambers Directory */}
              <div className="bg-white p-6 rounded-[2rem] border border-sage-medium">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-5 border-b border-dashed border-sage-medium/60 pb-4">
                  <div>
                    <h3 className="text-lg font-black text-forest tracking-tight flex items-center gap-2">
                      <Users className="w-5 h-5 text-sage-dark" /> Physicians Staff Chambers Directory
                    </h3>
                    <p className="text-xs text-sage-dark">Filter credentials parameters or schedule live consultations.</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-sage-dark font-medium">Filter Unit:</span>
                    <select
                      value={selectedSpecialtyFilter}
                      onChange={(e) => setSelectedSpecialtyFilter(e.target.value)}
                      className="bg-sand border border-sage-medium rounded-xl text-xs px-3.5 py-1.5 font-bold focus:outline-none"
                    >
                      <option value="All">All Specialties</option>
                      <option value="Cardiology">Cardiology</option>
                      <option value="Pediatrics">Pediatrics</option>
                      <option value="Dermatology">Dermatology</option>
                      <option value="General Medicine">General Medicine</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {doctors
                    .filter(d => selectedSpecialtyFilter === "All" || d.specialization === selectedSpecialtyFilter)
                    .map(doc => (
                      <div key={doc.doctor_id} className="p-4 bg-sand rounded-2.5xl border border-sage-medium flex gap-4 hover:shadow-sm transition-all duration-300">
                        <img src={doc.avatar} className="w-14 h-14 rounded-full border border-sage-medium/50 bg-white" alt="Doc Avatar" />
                        <div className="flex-1 flex flex-col justify-between gap-2">
                          <div>
                            <div className="flex justify-between items-start">
                              <h4 className="font-extrabold text-sm text-forest">{doc.name}</h4>
                              <span className="bg-sage-medium text-sage-dark text-[10px] uppercase font-black tracking-wider px-2.5 py-0.5 rounded-full border border-sage-medium">
                                {doc.specialization}
                              </span>
                            </div>
                            <p className="text-xs text-sage-dark mt-0.5">{doc.experience} years clinical credentials</p>
                            <p className="text-xs text-forest/75 italic mt-1 font-semibold flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 text-sage-dark" /> {doc.availability}
                            </p>
                          </div>
                          
                          <div className="flex items-center justify-between border-t border-dashed border-sage-medium/40 pt-2.5 mt-1">
                            <span className="text-[10px] font-black uppercase text-sage-dark tracking-widest flex items-center gap-1.5">
                              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block animate-pulse"></span> Active Today
                            </span>
                            <button
                              onClick={() => {
                                setBookingDocId(doc.doctor_id);
                                setActiveRole("patient");
                                triggerAlert(`Selected ${doc.name}. Redirected to patient planner module to submit appointment log.`, "info");
                              }}
                              className="text-xs font-black text-terracotta hover:underline flex items-center gap-1"
                            >
                              Schedule Care <ArrowRight className="w-3.5 h-3.5 text-terracotta" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

          {/* ======================================= */}
          {/* VIEWPORT 2: PATIENT ACCOUNT CONTROL PANEL */}
          {/* ======================================= */}
          {activeRole === "patient" && (
            <div id="patient-view" className="flex flex-col gap-6 animate-fadeIn">
              
              {/* Profile Account Switcher banner */}
              <div className="bg-white p-5 rounded-[2rem] border border-sage-medium flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-sage-light text-sage-dark flex items-center justify-center font-black text-base border border-sage-medium">
                    {currentPatientObj?.name[0] || "P"}
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-forest">Somatic Profile: <span className="text-terracotta">{currentPatientObj?.name}</span></h3>
                    <p className="text-xs text-sage-dark">Demographics: Age {currentPatientObj?.age} • Gender: {currentPatientObj?.gender} • Contacts: {currentPatientObj?.phone}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-sage-dark font-medium">Switch Active Profile:</span>
                  <select
                    value={selectedPatientId}
                    onChange={(e) => {
                      setSelectedPatientId(e.target.value);
                      triggerAlert(`Switched patient diagnostics directory view to profile of ${patients.find(p => p.patient_id === e.target.value)?.name}`, "info");
                    }}
                    className="bg-sand border border-sage-medium rounded-xl text-xs px-3 py-1.5 font-bold focus:outline-none"
                  >
                    {patients.map(p => (
                      <option key={p.patient_id} value={p.patient_id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Patient Core Grid Actions: Vitals Tracker vs Booking Form */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* INTERACTIVE VITALS LOG BOARD */}
                <div className="bg-white p-6 rounded-[2rem] border border-sage-medium flex flex-col justify-between">
                  <div>
                    <h3 className="text-base font-black text-forest mb-2.5 flex items-center gap-2">
                      <HeartPulse className="w-5 h-5 text-terracotta" /> Dynamic Biometrics Tracker
                    </h3>
                    <p className="text-xs text-sage-dark leading-relaxed mb-4">
                      Submit current physical tracking parameters. Consulting clinicians will analyze your logged database on their console in real-time.
                    </p>

                    <form onSubmit={handleLogVitals} className="space-y-3 bg-sand/50 p-4 rounded-2xl border border-sage-medium">
                      
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[8px] font-black uppercase tracking-widest text-[#4A634A] mb-1">Blood Pressure Systolic</label>
                          <input
                            type="number"
                            value={vitalSystolic}
                            onChange={(e) => setVitalSystolic(Number(e.target.value))}
                            className="w-full bg-white border border-sage-medium rounded-xl px-3 py-1.5 text-xs font-bold text-center focus:outline-none"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-[8px] font-black uppercase tracking-widest text-[#4A634A] mb-1">Blood Pressure Diastolic</label>
                          <input
                            type="number"
                            value={vitalDiastolic}
                            onChange={(e) => setVitalDiastolic(Number(e.target.value))}
                            className="w-full bg-white border border-sage-medium rounded-xl px-3 py-1.5 text-xs font-bold text-center focus:outline-none"
                            required
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[8px] font-black uppercase tracking-widest text-[#4A634A] mb-1">Heart Pulse (bpm)</label>
                          <input
                            type="number"
                            value={vitalHeartRate}
                            onChange={(e) => setVitalHeartRate(Number(e.target.value))}
                            className="w-full bg-white border border-sage-medium rounded-xl px-3 py-1.5 text-xs font-bold text-center focus:outline-none"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-[8px] font-black uppercase tracking-widest text-[#4A634A] mb-1">Body Weight (kg)</label>
                          <input
                            type="number"
                            value={vitalWeight}
                            onChange={(e) => setVitalWeight(Number(e.target.value))}
                            className="w-full bg-white border border-sage-medium rounded-xl px-3 py-1.5 text-xs font-bold text-center focus:outline-none"
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[8px] font-black uppercase tracking-widest text-[#4A634A] mb-1">Somatic Symptoms Note</label>
                        <input
                          type="text"
                          value={vitalSymptoms}
                          onChange={(e) => setVitalSymptoms(e.target.value)}
                          placeholder="e.g. minor cough, high stress, chest stiffness..."
                          className="w-full bg-white border border-sage-medium rounded-xl px-3 py-1.5 text-xs focus:outline-none"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-sage-light text-sage-dark hover:bg-sage-medium border border-sage-medium font-bold py-2 rounded-xl text-[11px] uppercase tracking-wider transition-colors"
                      >
                        Submit Biometrics Log
                      </button>
                    </form>
                  </div>

                  {/* Vitals logs lists in patient */}
                  <div className="mt-4 pt-3 border-t border-dashed border-sage-medium/50">
                    <p className="text-[10px] uppercase font-black text-sage-dark tracking-wider mb-2">Registered Metric History Logs:</p>
                    <div className="max-h-24 overflow-y-auto space-y-1.5 pr-1">
                      {vitals.filter(v => v.patient_id === selectedPatientId).length === 0 ? (
                        <p className="text-[11px] text-sage-dark italic">No biometrics logs uploaded.</p>
                      ) : (
                        vitals
                          .filter(v => v.patient_id === selectedPatientId)
                          .map(v => (
                            <div key={v.id} className="text-[10.5px] bg-sand p-2 rounded-xl border border-sage-medium flex justify-between items-center">
                              <span className="font-semibold text-forest text-[11px]">BP: <strong className="text-terracotta">{v.systolic}/{v.diastolic}</strong> | Pulse: <strong>{v.heartRate} bpm</strong></span>
                              <span className="text-[8.5px] text-sage-dark/80 bg-white border p-1 rounded font-semibold">{new Date(v.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                            </div>
                          ))
                      )}
                    </div>
                  </div>
                </div>

                {/* Patient booking Scheduler Card */}
                <div className="bg-white p-6 rounded-[2rem] border border-sage-medium flex flex-col justify-between">
                  <div>
                    <h3 className="text-base font-black text-forest mb-4 flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-terracotta bg-terracotta/10 p-1 rounded-lg" /> Schedule Medical Appointment
                    </h3>
                    
                    <form onSubmit={handleBookAppointment} className="space-y-4">
                      <div>
                        <label className="block text-[9px] font-black uppercase tracking-widest text-[#4A634A] mb-1.5">Choose Specialist Physician</label>
                        <select
                          value={bookingDocId}
                          onChange={(e) => setBookingDocId(e.target.value)}
                          className="w-full bg-sand border border-sage-medium rounded-xl px-3 py-2.5 text-xs font-semibold focus:outline-none"
                          required
                        >
                          <option value="">-- Choose Sristi Expert Clinician --</option>
                          {doctors.map(d => (
                            <option key={d.doctor_id} value={d.doctor_id}>
                              {d.name} ({d.specialization}) - credentials {d.experience}y
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[9px] font-black uppercase tracking-widest text-[#4A634A] mb-1.5">Consultation Date</label>
                          <input
                            type="date"
                            value={bookingDate}
                            onChange={(e) => setBookingDate(e.target.value)}
                            className="w-full bg-sand border border-sage-medium rounded-xl px-3 py-2 text-xs focus:outline-none font-semibold text-center"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] font-black uppercase tracking-widest text-[#4A634A] mb-1.5">Preferred slot</label>
                          <select
                            value={bookingTime}
                            onChange={(e) => setBookingTime(e.target.value)}
                            className="w-full bg-sand border border-sage-medium rounded-xl px-3 py-2 text-xs focus:outline-none font-semibold text-center"
                          >
                            <option value="09:00 AM">09:00 AM</option>
                            <option value="09:30 AM">09:30 AM</option>
                            <option value="10:00 AM">10:00 AM</option>
                            <option value="10:30 AM">10:30 AM</option>
                            <option value="11:00 AM">11:00 AM</option>
                            <option value="11:30 AM">11:30 AM</option>
                            <option value="01:00 PM">01:00 PM</option>
                            <option value="02:00 PM">02:00 PM</option>
                          </select>
                        </div>
                      </div>

                      <div className="bg-sage-light/60 p-3.5 rounded-xl border border-sage-medium text-[10px] leading-relaxed text-sage-dark font-medium">
                        ⚠️ Allocating calendars for <strong className="text-forest">today (June 16, 2026)</strong> immediately flags and generates a dynamic <strong className="text-terracotta">Live Queue Ticket</strong>.
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-sage-dark text-white py-3 font-extrabold rounded-xl text-xs hover:bg-forest transition-colors shadow-sm"
                      >
                        Book Appointment & Generate Queue Ticket
                      </button>
                    </form>
                  </div>

                  {/* Submit registration folder */}
                  <div className="mt-4 pt-3 border-t border-dashed border-sage-medium/50 flex items-center justify-between">
                    <span className="text-xs text-sage-dark font-semibold">New client? Register file folder:</span>
                    <button
                      onClick={() => {
                        setActiveRole("patient");
                        const namePrompt = prompt("Enter Patient Full Name:");
                        const emailPrompt = prompt("Enter Email address:");
                        if (namePrompt && emailPrompt) {
                          const newPatId = "pat_" + Math.random().toString(36).substring(2, 9);
                          const newPatientObj: Patient = {
                            patient_id: newPatId,
                            name: namePrompt,
                            email: emailPrompt,
                            phone: "555-0100",
                            age: 32,
                            gender: "Female",
                            medicalHistory: ["Patient folder created. No historical records recorded."],
                            created_at: new Date().toISOString()
                          };
                          setPatients(prev => [...prev, newPatientObj]);
                          setSelectedPatientId(newPatId);
                          pushNotification(newPatId, `Successfully registered and logged in as ${namePrompt}!`, "success");
                          triggerAlert(`Registered successfully as ${namePrompt}!`, "success");
                        }
                      }}
                      className="text-xs font-black text-terracotta hover:underline"
                    >
                      Click to Register
                    </button>
                  </div>
                </div>
              </div>

              {/* Patient live Appointments Waitlist tracking system view */}
              <div className="bg-white p-6 rounded-[2rem] border border-sage-medium">
                <h3 className="text-base font-black text-forest mb-4 flex items-center gap-2">
                  <Clipboard className="w-5 h-5 text-sage-dark bg-sage-light p-1 rounded-lg" /> Outpatient Queue & Consultation Tracking Desk
                </h3>

                <div className="space-y-4">
                  {appointments.filter(a => a.patient_id === selectedPatientId).length === 0 ? (
                    <div className="text-center p-8 bg-sand/30 border border-dashed rounded-[1.5rem] text-xs text-sage-dark italic font-semibold">
                      Your clinical schedule is currently clean. Select a specialist practitioner above.
                    </div>
                  ) : (
                    appointments
                      .filter(a => a.patient_id === selectedPatientId)
                      .map(apt => {
                        const targetDoc = doctors.find(d => d.doctor_id === apt.doctor_id);
                        const relatedQueue = queues.find(q => q.appointment_id === apt.appointment_id);
                        
                        // Waitlist ahead calculations
                        let waitRank = 0;
                        if (relatedQueue && relatedQueue.queue_status === "Waiting") {
                          const activeDocAptIds = appointments
                            .filter(a => a.doctor_id === apt.doctor_id && a.appointment_date === "2026-06-16")
                            .map(a => a.appointment_id);
                          
                          const docWaitList = queues
                            .filter(q => activeDocAptIds.includes(q.appointment_id) && q.queue_status === "Waiting")
                            .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
                          
                          waitRank = docWaitList.findIndex(q => q.queue_id === relatedQueue.queue_id) + 1;
                        }

                        // Determine clinical rooms current target
                        const docAptsKeys = appointments
                          .filter(a => a.doctor_id === apt.doctor_id && a.appointment_date === "2026-06-16")
                          .map(a => a.appointment_id);
                        const docServingQObj = queues.find(q => docAptsKeys.includes(q.appointment_id) && q.queue_status === "Active");
                        const docServingPat = docServingQObj 
                          ? (appointments.find(a => a.appointment_id === docServingQObj.appointment_id)
                              ? patients.find(p => p.patient_id === appointments.find(a => a.appointment_id === docServingQObj.appointment_id)?.patient_id)?.name
                              : "N/A")
                          : "None";

                        return (
                          <div key={apt.appointment_id} className="p-5 bg-sand rounded-2.5xl border border-sage-medium flex flex-col md:flex-row justify-between gap-4">
                            <div className="flex-1 flex gap-3.5">
                              <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center border text-sage-dark shadow-inner">
                                <Stethoscope className="w-5 h-5" />
                              </div>
                              <div>
                                <h4 className="font-extrabold text-sm text-forest">{targetDoc?.name} ({targetDoc?.specialization})</h4>
                                <p className="text-xs text-sage-dark flex items-center gap-1 mt-0.5">
                                  <Calendar className="w-3.5 h-3.5 text-sage-dark" /> Scheduled: {apt.appointment_date} at {apt.appointment_time}
                                </p>
                                <div className="mt-3 flex items-center gap-2">
                                  <span className={`px-3 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${
                                    apt.status === "In Consultation"
                                      ? "bg-terracotta/20 text-terracotta animate-pulse"
                                      : apt.status === "Completed"
                                      ? "bg-sage-dark/15 text-sage-dark"
                                      : apt.status === "Cancelled"
                                      ? "bg-red-100 text-red-600 border border-red-200"
                                      : "bg-[#FAF7F2] text-sage-dark border border-sage-medium"
                                  }`}>
                                    {apt.status}
                                  </span>
                                  {relatedQueue && (
                                    <span className="bg-forest text-white font-black px-2.5 py-0.5 text-[9px] rounded-full uppercase tracking-wider">
                                      TICKET # {relatedQueue.queue_number}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Live Track Card layout */}
                            {relatedQueue && (
                              <div className="bg-white p-4 rounded-2xl border border-sage-medium flex flex-col justify-between md:w-64 gap-3 shadow-inner">
                                <div className="flex justify-between items-center text-[9px] uppercase font-black text-sage-dark tracking-widest pb-1.5 border-b">
                                  <span>Queue Tracking</span>
                                  <span className="text-terracotta flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-terracotta inline-block animate-ping"></span> Live updates
                                  </span>
                                </div>

                                {relatedQueue.queue_status === "Waiting" && (
                                  <div className="space-y-1 text-xs">
                                    <p className="text-forest">Wait Roster Rank: <strong className="text-forest text-sm">#{waitRank} in Line</strong></p>
                                    <p className="text-forest">Average wait: <strong className="text-terracotta text-sm">~{relatedQueue.estimated_wait_time} mins</strong></p>
                                    <p className="text-[10px] text-sage-dark/85 bg-sand p-1 rounded border mt-1">Serving currently: <strong>{docServingPat}</strong></p>
                                  </div>
                                )}

                                {relatedQueue.queue_status === "Active" && (
                                  <div className="text-center bg-terracotta/10 p-3 rounded-xl border border-terracotta/20 space-y-1">
                                    <p className="text-xs font-black text-terracotta">Your Turn! Go Inside</p>
                                    <p className="text-[10px] text-sage-dark leading-relaxed font-semibold">Please head to physician consultation suite #A2 immediately.</p>
                                  </div>
                                )}

                                {relatedQueue.queue_status === "Completed" && (
                                  <p className="text-xs text-sage-dark font-extrabold italic text-center text-[11px]">✓ consultation Complete.</p>
                                )}

                                {relatedQueue.queue_status === "Skipped" && (
                                  <p className="text-xs text-red-600 font-extrabold italic text-center text-[11px]">✗ Absent / Canceled Appointment</p>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })
                  )}
                </div>
              </div>

              {/* Patient Prescriptions Archive Folder */}
              <div className="bg-white p-6 rounded-[2rem] border border-sage-medium">
                <h3 className="text-base font-black text-forest mb-4 flex items-center gap-2">
                  <Pill className="w-5 h-5 text-sage-dark bg-sage-light p-1 rounded-lg" /> Your Rx Clinical Prescriptions & Diagnosis Archive
                </h3>

                <div className="space-y-3.5">
                  {prescriptions.filter(p => p.patient_id === selectedPatientId).length === 0 ? (
                    <div className="text-center p-6 bg-sand/30 border border-dashed rounded-2xl text-[11px] text-sage-dark italic">
                      No prescription logs currently recorded for your profile. Complete a visit to receive medical charts.
                    </div>
                  ) : (
                    prescriptions
                      .filter(p => p.patient_id === selectedPatientId)
                      .map(p => (
                        <div key={p.id} className="p-4 bg-sage-light/35 border border-sage-medium rounded-2xl flex flex-col gap-2">
                          <div className="flex justify-between items-start border-b border-dashed border-sage-medium/50 pb-2">
                            <div>
                              <p className="font-bold text-xs text-forest">{p.conditions}</p>
                              <p className="text-[10px] text-sage-dark mt-0.5">Issued: {p.date} by {p.doctor_name} ({p.doctor_specialization})</p>
                            </div>
                            <span className="bg-white border text-sage-dark text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded">Rx ID: {p.id}</span>
                          </div>
                          <div className="text-xs">
                            <p className="text-forest font-semibold"><strong className="text-terracotta">Rx:</strong> {p.medications}</p>
                            {p.notes && <p className="text-[11px] text-sage-dark font-medium mt-1">Notes: "{p.notes}"</p>}
                          </div>
                        </div>
                      ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ======================================= */}
          {/* VIEWPORT 3: DOCTOR STATION CLINICAL SUITE */}
          {/* ======================================= */}
          {activeRole === "doctor" && (
            <div id="doctor-view" className="flex flex-col gap-6 animate-fadeIn">
              
              {/* Doctor Switch consoles card */}
              <div className="bg-white p-5 rounded-[2rem] border border-sage-medium flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex items-center gap-3">
                  <img src={currentDoctorObj?.avatar} className="w-11 h-11 border border-sage-medium/50 rounded-full bg-white shadow-inner" alt="Doc avatar" />
                  <div>
                    <h3 className="text-sm font-bold text-forest">Consulting Chamber: <span className="text-[#4A634A]">{currentDoctorObj?.name}</span></h3>
                    <p className="text-xs text-sage-dark">Chamber unit: {currentDoctorObj?.specialization} | Active timing: {currentDoctorObj?.availability}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-sage-dark font-medium">Switch Active Doctor Console:</span>
                  <select
                    value={selectedDoctorId}
                    onChange={(e) => {
                      setSelectedDoctorId(e.target.value);
                      triggerAlert(`Switched physician active consulting terminal to console of ${doctors.find(d => d.doctor_id === e.target.value)?.name}`, "info");
                    }}
                    className="bg-sand border border-sage-medium rounded-xl text-xs px-3.5 py-1.5 font-bold focus:outline-none"
                  >
                    {doctors.map(d => (
                      <option key={d.doctor_id} value={d.doctor_id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Active Clinician Queue Triage Board */}
              <div className="bg-white p-6 rounded-[2rem] border border-sage-medium relative overflow-hidden">
                <div className="absolute top-6 right-6 select-none">
                  <span className="bg-terracotta/10 text-terracotta border border-terracotta/20 px-3 py-1.5 rounded-full text-[9px] font-black tracking-widest uppercase flex items-center gap-1.5 animate-pulse">
                    <span className="w-2 h-2 rounded-full bg-terracotta inline-block"></span> Care Delivery Deck
                  </span>
                </div>

                <h3 className="text-2xl font-black text-forest tracking-tight">Outpatient Consult Area</h3>
                <p className="text-xs text-sage-dark">Call next waitlisted patients, write prescriptions, or check clinical assistant indicators.</p>

                {/* ACTIVE PATIENT FOCUS BOARD */}
                <div className="p-5 bg-sand rounded-2xl border border-sage-medium mt-5">
                  <span className="text-[9px] font-black text-sage-dark uppercase tracking-widest block mb-1">Currently Inside Chamber</span>
                  
                  {activeConsultationQueue ? (
                    (() => {
                      const activeApt = appointments.find(a => a.appointment_id === activeConsultationQueue.appointment_id);
                      const activePat = activeApt ? patients.find(p => p.patient_id === activeApt.patient_id) : null;
                      
                      // Pull latest vitals of this patient
                      const patientVitalsList = vitals.filter(v => v.patient_id === activePat?.patient_id);
                      const latestVitalsObj = patientVitalsList.length > 0 ? patientVitalsList[0] : null;

                      return (
                        <div className="space-y-4">
                          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                            <div className="flex items-end gap-3.5">
                              <span className="text-5xl md:text-6xl font-black tracking-tighter text-forest select-none">{activeConsultationQueue.queue_number}</span>
                              <div className="pb-1">
                                <h4 className="text-base font-extrabold text-[#2D3A2D]">{activePat?.name || "Patient folder"}</h4>
                                <p className="text-xs text-sage-dark italic font-semibold">Age: {activePat?.age} | {activePat?.gender} | Phone: {activePat?.phone}</p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              {activePat && (
                                <button
                                  onClick={() => handleTriggerAISummary(activePat)}
                                  className="bg-sage-dark text-white px-3.5 py-1.5 rounded-xl text-xs font-bold hover:bg-forest transition-colors flex items-center gap-1 shadow"
                                >
                                  <Sparkles className="w-3.5 h-3.5" /> AI Medical Checkup Report
                                </button>
                              )}
                              <button
                                onClick={() => handleCompleteCurrentConsultation(selectedDoctorId)}
                                className="bg-forest text-white px-3.5 py-1.5 rounded-xl text-xs font-bold hover:bg-black transition-colors"
                              >
                                End Consultation
                              </button>
                            </div>
                          </div>

                          {/* Displays Vitals metrics if available */}
                          <div className="bg-white p-3 rounded-xl border border-sage-medium flex flex-wrap gap-4 text-xs font-semibold">
                            <span className="text-[10px] uppercase font-black text-sage-dark pb-0 md:border-r md:pr-4">Vitals Logs:</span>
                            {latestVitalsObj ? (
                              <>
                                <span>Blood Pressure: <strong className="text-terracotta">{latestVitalsObj.systolic}/{latestVitalsObj.diastolic} mmHg</strong></span>
                                <span>Pulse: <strong>{latestVitalsObj.heartRate} bpm</strong></span>
                                {latestVitalsObj.weightKb && <span>Weight: <strong>{latestVitalsObj.weightKb} kg</strong></span>}
                                {latestVitalsObj.symptoms && <span className="text-sage-dark block italic text-[11px] w-full">Current symptoms logged: "{latestVitalsObj.symptoms}"</span>}
                              </>
                            ) : (
                              <span className="text-sage-dark font-medium italic">No biometric vitals logged by patient today.</span>
                            )}
                          </div>

                          {/* INTERACTIVE PRESCRIPTION COMPOSER */}
                          <form 
                            onSubmit={(e) => {
                              if (activePat) handleSavePrescription(e, activePat.patient_id);
                            }}
                            className="bg-white p-4 rounded-xl border border-sage-medium space-y-3"
                          >
                            <h4 className="text-xs font-black uppercase text-sage-dark tracking-wider flex items-center gap-1">
                              <Pill className="w-4 h-4 text-terracotta" /> Clinical Prescription Pad
                            </h4>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-[8px] font-black uppercase tracking-widest text-[#4A634A] mb-1">ICD-10 Diagnosed Condition</label>
                                <input
                                  type="text"
                                  value={prescConditions}
                                  onChange={(e) => setPrescConditions(e.target.value)}
                                  placeholder="e.g. Essential Hypertension (I10)"
                                  className="w-full bg-sand/60 border border-sage-medium px-3 py-1.5 rounded-lg text-xs font-bold focus:outline-none"
                                  required
                                />
                              </div>
                              <div>
                                <label className="block text-[8px] font-black uppercase tracking-widest text-[#4A634A] mb-1">Prescribed Medications Schedule</label>
                                <input
                                  type="text"
                                  value={prescMedications}
                                  onChange={(e) => setPrescMedications(e.target.value)}
                                  placeholder="e.g. Lisinopril 10mg once daily in morning"
                                  className="w-full bg-sand/60 border border-sage-medium px-3 py-1.5 rounded-lg text-xs font-bold focus:outline-none"
                                  required
                                />
                              </div>
                            </div>

                            <div>
                              <label className="block text-[8px] font-black uppercase tracking-widest text-[#4A634A] mb-1">Clinical Lifestyle Advice / Doctor Notes</label>
                              <input
                                type="text"
                                value={prescNotes}
                                onChange={(e) => setPrescNotes(e.target.value)}
                                placeholder="Low sodium intake, hydrate heavily, track biometrics morning"
                                className="w-full bg-sand/60 border border-sage-medium px-3 py-1.5 rounded-lg text-xs focus:outline-none"
                              />
                            </div>

                            <button
                              type="submit"
                              className="bg-sage-dark text-white px-4 py-1.5 rounded-lg text-[10.5px] uppercase tracking-wider font-extrabold hover:bg-forest transition-colors shadow-sm"
                            >
                              Sync & Record Rx Prescription
                            </button>
                          </form>
                        </div>
                      );
                    })()
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-sm font-semibold text-sage-dark italic">Chamber is empty. No clients actively consulting.</p>
                      <button
                        onClick={() => handleStartNextConsultation(selectedDoctorId)}
                        className="bg-sage-dark text-white mt-4 px-6 py-2.5 font-extrabold rounded-2xl text-xs hover:bg-forest transition-colors shadow-sm"
                      >
                        Call Next Patient (FIFO)
                      </button>
                    </div>
                  )}
                </div>

                {/* Quick actions desk */}
                <div className="grid grid-cols-3 gap-3.5 mt-5">
                  <div className="p-3 bg-sage-light/45 border border-sage-medium rounded-2xl text-center flex flex-col justify-center">
                    <span className="text-[8px] font-black uppercase text-sage-dark tracking-wider">Queue Roster</span>
                    <p className="text-lg font-black text-forest">{doctorWaitingQueueList.length} Standby</p>
                  </div>
                  <button
                    onClick={() => handleStartNextConsultation(selectedDoctorId)}
                    className="p-3 bg-sage-dark text-white font-black text-xs rounded-2xl hover:bg-[#2D3A2D] flex flex-col items-center justify-center gap-0.5"
                  >
                    <span>CALL NEXT</span>
                    <span className="text-[8px] opacity-75 font-normal uppercase tracking-wider"> Roster priority</span>
                  </button>
                  <button
                    onClick={() => handleSkipPatient(selectedDoctorId)}
                    className="p-3 bg-white border border-sage-medium text-terracotta font-black text-xs rounded-2xl hover:bg-sand flex flex-col items-center justify-center gap-0.5 animate-pulse hover:animate-none"
                  >
                    <span>MARK ABSENT (SKIP)</span>
                    <span className="text-[8px] text-sage-dark/80 font-normal uppercase tracking-wider">Cancel queue slot</span>
                  </button>
                </div>
              </div>

              {/* Doctors private queue scheduling list */}
              <div className="bg-white p-6 rounded-[2rem] border border-sage-medium">
                <h3 className="text-base font-black text-forest mb-4 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-sage-dark" /> Outpatient Waitlist Schedule (Today)
                </h3>

                <div className="space-y-3">
                  {doctorWaitingQueueList.length === 0 ? (
                    <p className="text-xs text-sage-dark font-medium italic text-center py-6">Your outpatient queue is completely clear.</p>
                  ) : (
                    doctorWaitingQueueList.map((entry, index) => {
                      const relatedApt = appointments.find(a => a.appointment_id === entry.appointment_id);
                      const relatedPat = relatedApt ? patients.find(p => p.patient_id === relatedApt.patient_id) : null;

                      return (
                        <div key={entry.queue_id} className="p-3.5 bg-sand rounded-2xl border border-sage-medium flex justify-between items-center text-xs animate-fadeIn">
                          <div className="flex items-center gap-3">
                            <span className="bg-sage-dark text-white font-black px-2.5 py-1 rounded-lg text-[10px] font-mono">
                              {entry.queue_number}
                            </span>
                            <div>
                              <p className="font-extrabold text-forest">{relatedPat?.name}</p>
                              <p className="text-[10px] text-sage-dark mt-0.5">Age {relatedPat?.age} | Medical History: "{relatedPat?.medicalHistory.slice(0, 1).join("")}"</p>
                            </div>
                          </div>
                          
                          <div className="text-right">
                            <p className="font-bold text-forest">Roster Rank: #{index + 1}</p>
                            <span className="text-[10.5px] text-terracotta font-black">~{entry.estimated_wait_time} mins</span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* AI Guidance Pre Consultation Analysis Panel */}
              {isAiLoading && (
                <div className="bg-white p-8 rounded-[2rem] border border-sage-medium text-center flex flex-col items-center justify-center gap-3 shadow-sm animate-pulse">
                  <div className="w-6 h-6 border-2 border-sage-dark border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-xs text-sage-dark tracking-wide font-medium">Sristi Clinical AI checking metabolic files and biometrics logs...</p>
                </div>
              )}

              {aiAssistantSummary && !isAiLoading && (
                <div className="bg-white p-6 rounded-[2rem] border border-sage-medium relative overflow-hidden animate-fadeIn">
                  <div className="absolute top-6 right-6 select-none">
                    <span className="bg-[#FAF7F2] border border-sage-medium px-2 py-0.5 rounded text-[8.5px] font-black tracking-widest uppercase text-sage-dark">Clinical GenAI</span>
                  </div>
                  <h3 className="text-base font-black text-forest mb-3 flex items-center gap-1.5">
                    <Sparkles className="text-terracotta w-5 h-5 animate-spin" style={{ animationDuration: "4s" }} /> Clinician Guidance Assistant Panel
                  </h3>
                  <pre className="bg-sand p-4 rounded-2xl text-[11px] text-forest font-mono leading-relaxed whitespace-pre-wrap overflow-x-auto border border-sage-medium shadow-inner">
                    {aiAssistantSummary}
                  </pre>
                  <p className="text-[9px] text-sage-dark/85 leading-relaxed italic mt-2.5">
                    Clinical assistance documentation generated based on diagnostic pre-screening algorithms to optimize physician task distribution.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* ======================================= */}
          {/* VIEWPORT 4: CLINIC ADMINISTRATORS CENTRAL PANEL */}
          {/* ======================================= */}
          {activeRole === "admin" && (
            <div id="admin-view" className="flex flex-col gap-6 animate-fadeIn">
              
              {/* ADMIN SYSTEM METRICS STATS cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-[2rem] border border-sage-medium text-center">
                  <p className="text-[10px] uppercase font-black text-sage-dark tracking-widest">Active Staff</p>
                  <p className="text-3xl font-black text-forest mt-1">{doctors.length}</p>
                </div>
                <div className="bg-white p-5 rounded-[2rem] border border-sage-medium text-center">
                  <p className="text-[10px] uppercase font-black text-sage-dark tracking-widest">Demographics files</p>
                  <p className="text-3xl font-black text-forest mt-1">{patients.length}</p>
                </div>
                <div className="bg-white p-5 rounded-[2rem] border border-sage-medium text-center">
                  <p className="text-[10px] uppercase font-black text-sage-dark tracking-widest">Appointments</p>
                  <p className="text-3xl font-black text-[#4A634A] mt-1">{appointments.length}</p>
                </div>
                <div className="bg-white p-5 rounded-[2rem] border border-sage-medium text-center animate-pulse hover:animate-none">
                  <p className="text-[10px] uppercase font-black text-sage-dark tracking-widest">Standby load</p>
                  <p className="text-3xl font-black text-terracotta mt-1">{activeQueuesCount}</p>
                </div>
              </div>

              {/* Analytical Reports charts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Recharts consultations log AreaChart */}
                <div className="bg-white p-6 rounded-[2rem] border border-sage-medium">
                  <h3 className="text-xs font-black text-forest uppercase tracking-widest mb-4">Patient Consultations Capacity (Hourly Flow)</h3>
                  <div className="h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={consultationTrendsData}>
                        <defs>
                          <linearGradient id="gradientColor" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#4A634A" stopOpacity={0.7}/>
                            <stop offset="95%" stopColor="#4A634A" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="name" stroke="#4A634A" fontSize={8} fontWeight="bold" />
                        <YAxis stroke="#4A634A" fontSize={8} fontWeight="bold" />
                        <Tooltip contentStyle={{ background: "#FAF7F2", border: "1px solid #DCE7DC", fontSize: 9, borderRadius: "12px" }} />
                        <Area type="monotone" dataKey="Consultations" stroke="#4A634A" fillOpacity={1} fill="url(#gradientColor)" strokeWidth={2.5} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Specialty Distribution PieChart */}
                <div className="bg-white p-6 rounded-[2rem] border border-sage-medium">
                  <h3 className="text-xs font-black text-forest uppercase tracking-widest mb-4">Staff Registry Specialty Allocations</h3>
                  <div className="h-44 w-full flex items-center justify-between">
                    <div className="w-1/2 h-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={specializationDistribution}
                            cx="50%"
                            cy="50%"
                            innerRadius={35}
                            outerRadius={55}
                            fill="#8884d8"
                            paddingAngle={5}
                            dataKey="value"
                          >
                            {specializationDistribution.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="w-1/2 flex flex-col gap-1.5 p-1 max-h-full overflow-y-auto">
                      {specializationDistribution.map((entry, index) => (
                        <div key={index} className="flex items-center gap-1.5 text-[10px] font-bold text-forest">
                          <span className="w-2.5 h-2.5 rounded-full inline-block shrink-0 shadow-inner" style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }}></span>
                          <span className="truncate">{entry.name}: {entry.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Central Outpatients Registries Panel */}
              <div className="bg-white p-6 rounded-[2rem] border border-sage-medium">
                <h3 className="text-base font-black text-forest mb-4 flex items-center gap-2">
                  <Users className="w-5 h-5 text-sage-dark bg-sage-light p-1 rounded-lg" /> Outpatients Registries Folder Central Directory
                </h3>
                <div className="space-y-3.5 max-h-56 overflow-y-auto pr-1">
                  {patients.map(p => {
                    const patientPrescs = prescriptions.filter(pres => pres.patient_id === p.patient_id);
                    return (
                      <div key={p.patient_id} className="p-4 bg-sand rounded-2xl border border-sage-medium flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                        <div className="space-y-0.5">
                          <p className="font-extrabold text-[#2D3A2D]">{p.name} <span className="text-[10px] text-sage-dark ml-2">({p.gender}, Age {p.age})</span></p>
                          <p className="text-xs text-sage-dark">Contacts: {p.email} | Mobile: {p.phone}</p>
                          {patientPrescs.length > 0 && (
                            <div className="text-[10px] text-[#4A634A] font-bold mt-1 bg-white border px-2 py-0.5 rounded-lg w-fit">
                              Rx Prescriptions: {patientPrescs.map(pr => pr.conditions).join(", ")}
                            </div>
                          )}
                        </div>
                        <button
                          onClick={() => handleRemovePatient(p.patient_id)}
                          className="bg-white hover:bg-red-50 text-terracotta border border-sage-medium px-3.5 py-1 rounded-xl text-xs font-bold transition-all"
                        >
                          Purge File
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Doctors Registry Operations CRUD */}
              <div className="bg-white p-6 rounded-[2rem] border border-sage-medium">
                <h3 className="text-base font-black text-forest mb-4 flex items-center gap-2">
                  <Stethoscope className="w-5 h-5 text-sage-dark bg-sage-light p-1 rounded-lg" /> Outpatient Clinics: Register Medical Practitioner
                </h3>

                <form onSubmit={handleAddDoctor} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end bg-sand p-4 rounded-2xl border border-sage-medium mb-5">
                  <div>
                    <label className="block text-[8px] uppercase font-black text-sage-dark tracking-widest mb-1">Doctor Full Name</label>
                    <input
                      type="text"
                      placeholder="Dr. Watson, MD"
                      value={newDocName}
                      onChange={(e) => setNewDocName(e.target.value)}
                      className="w-full bg-white border border-sage-medium px-3 py-1.5 rounded-xl text-xs focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[8px] uppercase font-black text-sage-dark tracking-widest mb-1">Clinic Assignment</label>
                    <select
                      value={newDocSpec}
                      onChange={(e) => setNewDocSpec(e.target.value)}
                      className="w-full bg-white border border-sage-medium px-3 py-1.5 rounded-xl text-xs focus:outline-none"
                    >
                      <option value="Cardiology">Cardiology</option>
                      <option value="Pediatrics">Pediatrics</option>
                      <option value="Dermatology">Dermatology</option>
                      <option value="General Medicine">General Medicine</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[8px] uppercase font-black text-sage-dark tracking-widest mb-1">Credentials (y)</label>
                    <input
                      type="number"
                      value={newDocExp}
                      onChange={(e) => setNewDocExp(Number(e.target.value))}
                      className="w-full bg-white border border-sage-medium px-3 py-1.5 rounded-xl text-xs focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-sage-dark text-white font-black py-2.5 rounded-xl text-xs hover:bg-forest transition-colors shadow-sm"
                  >
                    Add Clinic Practitioner
                  </button>
                </form>

                {/* Active Doctors roster directories */}
                <div className="space-y-2">
                  <p className="text-[10px] uppercase font-black text-sage-dark tracking-wider">Assigned Outpatient Staff roster List:</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {doctors.map(d => (
                      <div key={d.doctor_id} className="p-3 bg-sand rounded-xl border border-sage-medium flex justify-between items-center text-xs">
                        <div className="flex items-center gap-2.5">
                          <img src={d.avatar} className="w-8 h-8 rounded-full bg-white border border-sage-medium/55" alt="Avatar small" />
                          <div>
                            <p className="font-extrabold text-forest">{d.name}</p>
                            <p className="text-[10px] text-sage-dark">{d.specialization} Unit • {d.experience}y credentials</p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleRemoveDoctor(d.doctor_id)}
                          className="text-terracotta hover:bg-red-50 p-2 rounded-xl transition-colors shrink-0"
                          title=" Purge Doctor file"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* APPOINTMENTS OVERRIDES SYSTEM */}
              <div className="bg-white p-6 rounded-[2rem] border border-sage-medium">
                <h3 className="text-base font-black text-forest mb-4 flex items-center gap-2">
                  <Clipboard className="w-5 h-5 text-sage-dark bg-sage-light p-1 rounded-lg" /> Outpatient Overrides: Manage Clinical waitlists
                </h3>

                <div className="overflow-x-auto border border-sage-medium rounded-2xl bg-sand shadow-inner">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-sage-light text-sage-dark font-black uppercase text-[8px] border-b border-sage-medium tracking-widest">
                        <th className="p-3">Patient</th>
                        <th className="p-3">Practitioner</th>
                        <th className="p-3">Timeline</th>
                        <th className="p-3 text-center">Roster Code</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 text-center">Roster Adjustment</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sage-medium/40 text-forest">
                      {appointments.map(apt => {
                        const relatedPat = patients.find(p => p.patient_id === apt.patient_id);
                        const relatedDoc = doctors.find(d => d.doctor_id === apt.doctor_id);
                        const relatedQue = queues.find(q => q.appointment_id === apt.appointment_id);

                        return (
                          <tr key={apt.appointment_id} className="hover:bg-white/50 transition-colors">
                            <td className="p-3">
                              <p className="font-bold">{relatedPat?.name || "Purged profile"}</p>
                              <p className="text-[10px] text-sage-dark">{relatedPat?.phone || ""}</p>
                            </td>
                            <td className="p-3 font-semibold">{relatedDoc?.name || "N/A"}</td>
                            <td className="p-3 text-sage-dark font-medium">{apt.appointment_date} | {apt.appointment_time}</td>
                            <td className="p-3 text-center">
                              {relatedQue ? (
                                <span className="bg-forest text-white font-mono px-2 py-0.5 rounded text-[9px] font-bold">
                                  {relatedQue.queue_number}
                                </span>
                              ) : (
                                <span className="text-sage-dark text-[10px] italic">Not pre-queued</span>
                              )}
                            </td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded-full text-[8.5px] font-black uppercase tracking-wider ${
                                apt.status === "In Consultation"
                                  ? "bg-terracotta/20 text-terracotta"
                                  : apt.status === "Completed"
                                  ? "bg-sage-dark/15 text-sage-dark"
                                  : apt.status === "Cancelled"
                                  ? "bg-red-100 text-red-600 border border-red-200"
                                  : "bg-[#FAF7F2] text-sage-dark border border-sage-medium"
                              }`}>
                                {apt.status}
                              </span>
                            </td>
                            <td className="p-3 text-center flex items-center justify-center gap-2">
                              <select
                                value={apt.status}
                                onChange={(e) => handleUpdateAptStatus(apt.appointment_id, e.target.value as any)}
                                className="bg-white border border-sage-medium rounded text-[9.5px] font-bold px-1.5 py-0.5 focus:outline-none"
                              >
                                <option value="Waiting">Waiting</option>
                                <option value="In Consultation">Consulting</option>
                                <option value="Completed">Completed</option>
                                <option value="Cancelled">Absent</option>
                              </select>
                              <button
                                onClick={() => handleDeleteAppointment(apt.appointment_id)}
                                className="text-red-500 hover:bg-red-50 p-1 rounded"
                                title="Purge schedule"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* ADMINISTRATIVE SYSTEM AUDIT TRAIL STREAM */}
              <div className="bg-white p-6 rounded-[2rem] border border-sage-medium">
                <h3 className="text-xs font-black text-forest uppercase tracking-widest mb-3">Administrative Roster Audit Stream</h3>
                <div className="bg-sand p-4 rounded-xl border border-sage-medium max-h-48 overflow-y-auto space-y-2 pr-1">
                  {notifications.map(n => (
                    <div key={n.id} className="text-[11px] flex justify-between gap-4 py-1.5 border-b border-sage-medium/35 last:border-0">
                      <p className="text-forest/80 font-medium">
                        <strong className="text-sage-dark text-[8.5px] uppercase tracking-widest bg-white px-1.5 py-0.5 rounded border mr-2 font-black">{n.type}</strong>
                        {n.message}
                      </p>
                      <span className="text-[9px] text-sage-dark font-semibold shrink-0">{new Date(n.timestamp).toLocaleTimeString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Switcher Sidebar (4 Cols on Desktop) */}
        <aside id="app-sidebar" className="col-span-12 lg:col-span-4 flex flex-col gap-6">
          
          {/* Sristi PERSPECTIVE CONSOLE DECK */}
          <div className="bg-forest rounded-[2rem] p-6 text-white flex flex-col justify-between shadow-lg">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2.5 h-2.5 rounded-full bg-terracotta animate-pulse"></div>
                <h3 className="text-[9px] uppercase font-black tracking-widest text-[#FAF7F2] opacity-85">Roster Workspace Switcher</h3>
              </div>
              <h2 className="text-2xl font-black mb-3.5 tracking-tight">Interactive Consoles</h2>
              
              <p className="text-xs text-white/70 leading-relaxed mb-6">
                Sristi Healthcare is divided into three responsive portals. Select a panel below to write prescriptions (Doctor), log physiological vitals (Patient), or manage rosters (Admin).
              </p>

              <div className="space-y-3">
                <button
                  onClick={() => setActiveRole("home")}
                  className={`w-full flex items-center gap-3.5 p-3 rounded-2xl transition-all duration-300 text-left cursor-pointer ${
                    activeRole === "home"
                      ? "bg-[#FAF7F2] text-forest font-black shadow-md"
                      : "bg-white/10 hover:bg-white/18 text-[#FAF7F2]"
                  }`}
                >
                  <Activity className="w-5 h-5" />
                  <div>
                    <p className="text-xs font-bold leading-tight">1. Clinics Portal & Directory</p>
                    <p className="text-[9px] opacity-75">Somatic triage & expert medical list</p>
                  </div>
                </button>

                <button
                  onClick={() => setActiveRole("patient")}
                  className={`w-full flex items-center gap-3.5 p-3 rounded-2xl transition-all duration-300 text-left cursor-pointer ${
                    activeRole === "patient"
                      ? "bg-[#FAF7F2] text-forest font-black shadow-md"
                      : "bg-white/10 hover:bg-white/18 text-[#FAF7F2]"
                  }`}
                >
                  <Users className="w-5 h-5" />
                  <div>
                    <p className="text-xs font-bold leading-tight">2. Outpatients Console</p>
                    <p className="text-[9px] opacity-75">Log BP/vitals, book consult cards, Rx record</p>
                  </div>
                </button>

                <button
                  onClick={() => setActiveRole("doctor")}
                  className={`w-full flex items-center gap-3.5 p-3 rounded-2xl transition-all duration-300 text-left cursor-pointer ${
                    activeRole === "doctor"
                      ? "bg-[#FAF7F2] text-forest font-black shadow-md"
                      : "bg-white/10 hover:bg-white/18 text-[#FAF7F2]"
                  }`}
                >
                  <Stethoscope className="w-5 h-5" />
                  <div>
                    <p className="text-xs font-bold leading-tight">3. Doctor Consultation Chambers</p>
                    <p className="text-[9px] opacity-75">Call patients, write custom Rx, clinical AI reports</p>
                  </div>
                </button>

                <button
                  onClick={() => setActiveRole("admin")}
                  className={`w-full flex items-center gap-3.5 p-3 rounded-2xl transition-all duration-300 text-left cursor-pointer ${
                    activeRole === "admin"
                      ? "bg-[#FAF7F2] text-forest font-black shadow-md"
                      : "bg-white/10 hover:bg-white/18 text-[#FAF7F2]"
                  }`}
                >
                  <TrendingUp className="w-5 h-5" />
                  <div>
                    <p className="text-xs font-bold leading-tight">4. Central Operations Desk (Admin)</p>
                    <p className="text-[9px] opacity-75">Manage physician roster lists, overrides & health metrics</p>
                  </div>
                </button>
              </div>
            </div>

            <div className="bg-white/10 px-4 py-3 rounded-xl border border-white/10 text-[10px] leading-relaxed text-white/80 mt-6 select-none font-semibold">
              ℹ️ Clinical databases are fully integrated! Submit bp journals on "Patient", view them under "Doctor chambers", write Rx and watch it sync across charts dynamically!
            </div>
          </div>

          {/* REAL-TIME queue notifications updates feed */}
          <div className="bg-white rounded-[2rem] p-6 border border-sage-medium">
            <h3 className="text-xs font-black text-forest uppercase tracking-widest mb-4 flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-sage-dark" /> Immediate Waitlist updates
            </h3>

            <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
              {notifications.slice(0, 5).map(n => (
                <div key={n.id} className="flex gap-2.5 text-xs bg-sand p-3 rounded-2xl border border-sage-medium/50 animate-fadeIn">
                  <div className={`w-2 h-2 rounded-full shrink-0 mt-1.5 ${
                    n.type === "success" ? "bg-emerald-500 animate-pulse" : n.type === "warning" ? "bg-terracotta" : "bg-[#4A634A]"
                  }`}></div>
                  <div className="flex-1 space-y-0.5">
                    <p className="text-forest font-semibold leading-snug">{n.message}</p>
                    <span className="text-[8.5px] text-sage-dark/80 block">{new Date(n.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CLINIC CAPACITY LOAD SCALE */}
          <div className="bg-white rounded-[2rem] p-6 border border-sage-medium">
            <h3 className="text-xs font-black text-sage-dark uppercase tracking-widest mb-3">Clinical load optimizer parameters</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-end">
                <span className="text-3xl font-black text-forest">
                  {Math.round(((completedTodayCount + activeQueuesCount) / 10) * 100)}%
                </span>
                <span className="text-[9px] uppercase font-black text-sage-dark tracking-wider">Load Limit Capacity</span>
              </div>
              <div className="w-full bg-sage-light h-3 rounded-full overflow-hidden border">
                <div 
                  className="bg-sage-dark h-full rounded-full transition-all duration-500" 
                  style={{ width: `${Math.min((((completedTodayCount + activeQueuesCount) / 10) * 100), 100)}%` }}
                ></div>
              </div>
              <p className="text-[10px] text-sage-dark/85 leading-relaxed font-semibold">
                Sristi Outpatient has {completedTodayCount + activeQueuesCount} of 10 average hourly consultation parameters occupied right now.
              </p>
            </div>
          </div>
        </aside>
      </main>

      {/* Sristi footer bar */}
      <footer className="fixed bottom-0 left-0 right-0 p-4 bg-white/90 backdrop-blur-md border-t border-sage-medium z-40 select-none hidden md:block">
        <div className="max-w-7xl mx-auto flex justify-between items-center text-xs text-sage-dark font-semibold">
          <div className="flex items-center gap-6">
            <span className="font-black text-forest tracking-wider uppercase">Scenario Workflow Guide:</span>
            <div className="flex items-center gap-1">
              <span className="bg-sage-dark text-white font-mono px-1.5 py-0.5 rounded text-[9.5px]">1</span>
              <span>Select "Outpatients Panel", log bp indices & schedule an appointment and check live queues rank.</span>
            </div>
            <span className="opacity-50 font-bold">➔</span>
            <div className="flex items-center gap-1">
              <span className="bg-sage-dark text-white font-mono px-1.5 py-0.5 rounded text-[9.5px]">2</span>
              <span>Go to "Doctor Chambers", click "Call Patient" - write diagnostics Rx and submit details.</span>
            </div>
            <span className="opacity-50 font-bold">➔</span>
            <div className="flex items-center gap-1">
              <span className="bg-sage-dark text-white font-mono px-1.5 py-0.5 rounded text-[9.5px]">3</span>
              <span>Return to patient panel to view live consult prescription updates on chart immediately!</span>
            </div>
          </div>
          <p className="font-extrabold text-forest uppercase tracking-widest text-[9.5px]">Sristi Healthcare Sanctuary • 2026</p>
        </div>
      </footer>
    </div>
  );
}
