/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Relational In-Memory Database for Smart Healthcare Management System

export interface Patient {
  patient_id: string;
  name: string;
  email: string;
  phone: string;
  password?: string;
  age: number;
  gender: string;
  medicalHistory: string[];
  created_at: string;
}

export interface Doctor {
  doctor_id: string;
  name: string;
  specialization: string;
  experience: number;
  availability: string;
  status: "Active" | "Completed" | "Offline"; // Doctor's general stance
}

export interface Appointment {
  appointment_id: string;
  patient_id: string;
  doctor_id: string;
  appointment_date: string;
  appointment_time: string;
  status: "Waiting" | "In Consultation" | "Completed" | "Cancelled";
}

export interface QueueEntry {
  queue_id: string;
  appointment_id: string;
  queue_number: string;
  queue_status: "Waiting" | "Active" | "Completed" | "Skipped";
  estimated_wait_time: number; // in minutes
  created_at: string;
}

export interface SystemNotification {
  id: string;
  patient_id: string;
  message: string;
  timestamp: string;
  type: "info" | "warning" | "success";
}

// In-Memory Collections simulating relational tables
export let patients: Patient[] = [
  {
    patient_id: "pat_1",
    name: "John Carter",
    email: "john@example.com",
    phone: "123-456-7890",
    password: "password123", // in production standard this is hashed.
    age: 38,
    gender: "Male",
    medicalHistory: ["Hypertension (dx 2024)", "Mild seasonal asthma"],
    created_at: "2026-05-10T10:00:00Z"
  },
  {
    patient_id: "pat_2",
    name: "Alice Vance",
    email: "alice@example.com",
    phone: "234-567-8901",
    password: "password123",
    age: 29,
    gender: "Female",
    medicalHistory: ["None reported"],
    created_at: "2026-06-01T14:30:00Z"
  },
  {
    patient_id: "pat_3",
    name: "Robert Miller",
    email: "robert@example.com",
    phone: "345-678-9012",
    password: "password123",
    age: 52,
    gender: "Male",
    medicalHistory: ["Type 2 Diabetes (dx 2022)"],
    created_at: "2026-06-12T09:15:00Z"
  }
];

export let doctors: Doctor[] = [
  {
    doctor_id: "doc_1",
    name: "Dr. Sarah Jenkins",
    specialization: "Cardiology",
    experience: 12,
    availability: "9:00 AM - 3:00 PM",
    status: "Active"
  },
  {
    doctor_id: "doc_2",
    name: "Dr. Robert Chen",
    specialization: "Pediatrics",
    experience: 8,
    availability: "10:00 AM - 5:00 PM",
    status: "Active"
  },
  {
    doctor_id: "doc_3",
    name: "Dr. Elena Rostova",
    specialization: "Dermatology",
    experience: 15,
    availability: "8:00 AM - 2:00 PM",
    status: "Active"
  },
  {
    doctor_id: "doc_4",
    name: "Dr. Marcus Vance",
    specialization: "General Medicine",
    experience: 10,
    availability: "9:00 AM - 5:00 PM",
    status: "Active"
  }
];

export let appointments: Appointment[] = [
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

export let queues: QueueEntry[] = [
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

export let notifications: SystemNotification[] = [
  {
    id: "not_1",
    patient_id: "pat_1",
    message: "Welcome to SmartHealth. Your consultation with Dr. Sarah Jenkins has started.",
    timestamp: "2026-06-16T09:00:20Z",
    type: "success"
  },
  {
    id: "not_2",
    patient_id: "pat_2",
    message: "Appointment confirmed with Dr. Sarah Jenkins. You are position #1 in queue.",
    timestamp: "2026-06-16T09:12:00Z",
    type: "info"
  }
];

// Helper to push persistent updates
export function addNotification(patientId: string, message: string, type: "info" | "warning" | "success" = "info") {
  const newNot: SystemNotification = {
    id: "not_" + Math.random().toString(36).substr(2, 9),
    patient_id: patientId,
    message,
    timestamp: new Date().toISOString(),
    type
  };
  notifications.unshift(newNot);
  return newNot;
}

// Queue recalculation algorithm
export function recalculateQueueTimes(doctorId: string) {
  // Find all queue items for today's appointments for this doctor
  const doctorAppointments = appointments.filter(
    a => a.doctor_id === doctorId && a.appointment_date === "2026-06-16"
  );
  
  const activeAptIds = doctorAppointments.map(a => a.appointment_id);
  
  // Filter queue entries corresponding to these appointments, sorted by registration/creation time
  const doctorQueues = queues
    .filter(q => activeAptIds.includes(q.appointment_id))
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

  let waitingIndex = 0;
  for (let i = 0; i < doctorQueues.length; i++) {
    const qEntry = doctorQueues[i];
    const apt = appointments.find(a => a.appointment_id === qEntry.appointment_id);
    
    if (qEntry.queue_status === "Active") {
      qEntry.estimated_wait_time = 0;
      if (apt) apt.status = "In Consultation";
    } else if (qEntry.queue_status === "Waiting") {
      // 15 minutes estimated per waiting patient ahead of them
      qEntry.estimated_wait_time = (waitingIndex + 1) * 15;
      waitingIndex++;
      if (apt) apt.status = "Waiting";
    } else if (qEntry.queue_status === "Completed") {
      qEntry.estimated_wait_time = 0;
      if (apt) apt.status = "Completed";
    } else if (qEntry.queue_status === "Skipped") {
      qEntry.estimated_wait_time = 0;
      if (apt) apt.status = "Cancelled";
    }
  }
}

// Booking function
export function createAppointment(patientId: string, doctorId: string, date: string, time: string): { appointment: Appointment, queue?: QueueEntry } {
  const aptId = "apt_" + Math.random().toString(36).substr(2, 9);
  
  // Create appointment
  const newAppointment: Appointment = {
    appointment_id: aptId,
    patient_id: patientId,
    doctor_id: doctorId,
    appointment_date: date,
    appointment_time: time,
    status: "Waiting"
  };
  
  appointments.push(newAppointment);

  // If appointment is for today, immediately generate a Live Queue slot
  let newQueue: QueueEntry | undefined;
  if (date === "2026-06-16") {
    const doctor = doctors.find(d => d.doctor_id === doctorId);
    const prefix = doctor ? doctor.specialization.substring(0, 4).toUpperCase() : "GENE";
    
    // Count all queue entries for this doctor today
    const doctorAptIds = appointments
      .filter(a => a.doctor_id === doctorId && a.appointment_date === "2026-06-16")
      .map(a => a.appointment_id);
      
    const lastNum = queues
      .filter(q => doctorAptIds.includes(q.appointment_id))
      .length;
      
    const queueNumber = `${prefix}-${101 + lastNum}`;
    const qId = "q_" + Math.random().toString(36).substr(2, 9);
    
    // Check if there is an active/consultation already. If not and queue is empty, let's keep it waiting first.
    // However, if there are absolutely no patients in consultation or waiting, we can leave it waiting
    // until the doctor manually begins calling clients, or we can seed it cleanly.
    newQueue = {
      queue_id: qId,
      appointment_id: aptId,
      queue_number: queueNumber,
      queue_status: "Waiting",
      estimated_wait_time: 15,
      created_at: new Date().toISOString()
    };
    
    queues.push(newQueue);
    recalculateQueueTimes(doctorId);
    
    // Find the wait time
    const updatedQ = queues.find(q => q.queue_id === qId);
    const waitTime = updatedQ ? updatedQ.estimated_wait_time : 15;
    
    addNotification(
      patientId,
      `Your appointment to ${doctor?.name || "Doctor"} is booked. Queue # is ${queueNumber}. Est. wait: ${waitTime} mins.`,
      "success"
    );
  } else {
    // Future appointment notification
    const doctor = doctors.find(d => d.doctor_id === doctorId);
    addNotification(
      patientId,
      `Successfully booked appointment with ${doctor?.name || "Doctor"} on ${date} at ${time}.`,
      "info"
    );
  }

  return { appointment: newAppointment, queue: newQueue };
}

// Doctor actions: Start, Complete, Skip consultation
export function startNextConsultation(doctorId: string) {
  // Find current active patient, if any, and close them as completed
  const doctorAptIds = appointments
    .filter(a => a.doctor_id === doctorId && a.appointment_date === "2026-06-16")
    .map(a => a.appointment_id);
    
  // Check if someone is already active
  const activeQ = queues.find(q => doctorAptIds.includes(q.appointment_id) && q.queue_status === "Active");
  if (activeQ) {
    activeQ.queue_status = "Completed";
    const apt = appointments.find(a => a.appointment_id === activeQ.appointment_id);
    if (apt) {
      apt.status = "Completed";
      addNotification(apt.patient_id, "Your consultation with Dr. Jenkins has completed. Stay healthy!", "success");
    }
  }

  // Find next waiting patient
  const sortedDoctorQueues = queues
    .filter(q => doctorAptIds.includes(q.appointment_id) && q.queue_status === "Waiting")
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

  if (sortedDoctorQueues.length > 0) {
    const nextQ = sortedDoctorQueues[0];
    nextQ.queue_status = "Active";
    const apt = appointments.find(a => a.appointment_id === nextQ.appointment_id);
    if (apt) {
      apt.status = "In Consultation";
      addNotification(apt.patient_id, "Your turn! Please enter the Consultation Room immediately.", "success");
      
      // Notify next in line as safety buffer
      const andNext = sortedDoctorQueues[1];
      if (andNext) {
        const nextApt = appointments.find(a => a.appointment_id === andNext.appointment_id);
        if (nextApt) {
          addNotification(nextApt.patient_id, `You are next in line (Queue: ${andNext.queue_number}). Please standby outside.`, "warning");
        }
      }
    }
  }

  recalculateQueueTimes(doctorId);
}

export function completeCurrentConsultation(doctorId: string) {
  const doctorAptIds = appointments
    .filter(a => a.doctor_id === doctorId && a.appointment_date === "2026-06-16")
    .map(a => a.appointment_id);

  const activeQ = queues.find(q => doctorAptIds.includes(q.appointment_id) && q.queue_status === "Active");
  if (activeQ) {
    activeQ.queue_status = "Completed";
    const apt = appointments.find(a => a.appointment_id === activeQ.appointment_id);
    if (apt) {
      apt.status = "Completed";
      addNotification(apt.patient_id, "Your consultation has finished successfully! Have a great day.", "success");
    }
  }

  // Automatically pull the next waiting person into Action
  const nextWaiting = queues
    .filter(q => doctorAptIds.includes(q.appointment_id) && q.queue_status === "Waiting")
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

  if (nextWaiting.length > 0) {
    const nextQ = nextWaiting[0];
    nextQ.queue_status = "Active";
    const apt = appointments.find(a => a.appointment_id === nextQ.appointment_id);
    if (apt) {
      apt.status = "In Consultation";
      addNotification(apt.patient_id, "Your consultation has started. Please proceed inside.", "success");
      
      // Alert next patient
      const secondaryNext = nextWaiting[1];
      if (secondaryNext) {
        const secApt = appointments.find(a => a.appointment_id === secondaryNext.appointment_id);
        if (secApt) {
          addNotification(secApt.patient_id, "You are now next in queue! Please prepare to meet your doctor.", "warning");
        }
      }
    }
  }

  recalculateQueueTimes(doctorId);
}

export function skipCurrentPatient(doctorId: string) {
  const doctorAptIds = appointments
    .filter(a => a.doctor_id === doctorId && a.appointment_date === "2026-06-16")
    .map(a => a.appointment_id);

  // Skip active patient or first waiting patient
  const activeQ = queues.find(q => doctorAptIds.includes(q.appointment_id) && q.queue_status === "Active");
  if (activeQ) {
    activeQ.queue_status = "Skipped";
    const apt = appointments.find(a => a.appointment_id === activeQ.appointment_id);
    if (apt) {
      apt.status = "Cancelled";
      addNotification(apt.patient_id, "You were skipped as you were not present at call time. Please contact the front desk.", "warning");
    }
  } else {
    // If no active, skip the first waiting!
    const nextWaiting = queues
      .filter(q => doctorAptIds.includes(q.appointment_id) && q.queue_status === "Waiting")
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

    if (nextWaiting.length > 0) {
      const firstWait = nextWaiting[0];
      firstWait.queue_status = "Skipped";
      const apt = appointments.find(a => a.appointment_id === firstWait.appointment_id);
      if (apt) {
        apt.status = "Cancelled";
        addNotification(apt.patient_id, "You were skipped/marked absent. Please book a new slot if needed.", "warning");
      }
    }
  }

  // Draw the next active
  const remainingWaiting = queues
    .filter(q => doctorAptIds.includes(q.appointment_id) && q.queue_status === "Waiting")
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

  if (remainingWaiting.length > 0) {
    const nextQ = remainingWaiting[0];
    nextQ.queue_status = "Active";
    const apt = appointments.find(a => a.appointment_id === nextQ.appointment_id);
    if (apt) {
      apt.status = "In Consultation";
      addNotification(apt.patient_id, "Your consultation has started. Please proceed to the room.", "success");
    }
  }

  recalculateQueueTimes(doctorId);
}
