"use client";

import {
  Patient,
  TemperatureRecord,
  DoctorVisit,
  MAX_ROOMS,
  FEVER_THRESHOLD,
  CURE_STREAK_DAYS,
} from "./types";

const STORAGE_KEY = "quarantine_app_patients";

function notifyUpdate() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("quarantine-update"));
  }
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
}

function todayString(): string {
  return new Date().toISOString().slice(0, 10);
}

export function loadPatients(): Patient[] {
  if (typeof window === "undefined") return [];
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function getPatients(): Patient[] {
  return loadPatients();
}

function setPatients(patients: Patient[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(patients));
}

export function computeNoFeverStreak(records: TemperatureRecord[]): number {
  const sorted = [...records].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  let streak = 0;
  const seen = new Set<string>();
  for (const r of sorted) {
    if (seen.has(r.date)) continue;
    seen.add(r.date);
    if (r.temperature < FEVER_THRESHOLD) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

export function getAvailableRooms(): number[] {
  const patients = getPatients();
  const activePatients = patients.filter((p) => p.status === "active");
  const occupied = new Set(activePatients.map((p) => p.roomNumber));
  const available: number[] = [];
  for (let i = 1; i <= MAX_ROOMS; i++) {
    if (!occupied.has(i)) available.push(i);
  }
  return available;
}

export function admitPatient(data: {
  name: string;
  age: number;
  gender: string;
  roomNumber: number;
}): { success: boolean; error?: string; patient?: Patient } {
  const patients = getPatients();
  const activePatients = patients.filter((p) => p.status === "active");
  if (activePatients.length >= MAX_ROOMS) {
    return {
      success: false,
      error: "Facility is at full capacity (74/74 beds occupied).",
    };
  }
  if (data.roomNumber < 1 || data.roomNumber > MAX_ROOMS) {
    return {
      success: false,
      error: `Room number must be between 1 and ${MAX_ROOMS}.`,
    };
  }
  if (activePatients.some((p) => p.roomNumber === data.roomNumber)) {
    return {
      success: false,
      error: `Room ${data.roomNumber} is already occupied.`,
    };
  }
  if (!data.name.trim()) {
    return { success: false, error: "Patient name is required." };
  }
  if (data.age < 0 || data.age > 150) {
    return { success: false, error: "Age must be between 0 and 150." };
  }
  const patient: Patient = {
    id: generateId(),
    name: data.name.trim(),
    age: data.age,
    gender: data.gender,
    roomNumber: data.roomNumber,
    admissionDate: new Date().toISOString(),
    status: "active",
    temperatureRecords: [],
    doctorVisits: [],
  };
  patients.push(patient);
  setPatients(patients);
  notifyUpdate();
  return { success: true, patient };
}

export function recordTemperature(data: {
  patientId: string;
  temperature: number;
  recordedBy: string;
}): { success: boolean; error?: string } {
  const patients = getPatients();
  const patient = patients.find((p) => p.id === data.patientId);
  if (!patient) return { success: false, error: "Patient not found." };
  if (patient.status !== "active")
    return {
      success: false,
      error: "Cannot record temperature for a non-active patient.",
    };
  if (data.temperature < 34 || data.temperature > 42) {
    return {
      success: false,
      error: "Temperature must be between 34°C and 42°C.",
    };
  }
  if (!data.recordedBy.trim())
    return { success: false, error: "Nurse name is required." };

  const today = todayString();
  const todayTemps = patient.temperatureRecords.filter(
    (r) => r.date === today
  );
  if (todayTemps.length > 0) {
    return {
      success: false,
      error: `Temperature already recorded today at ${todayTemps[0].timestamp}. Only one reading per day allowed.`,
    };
  }

  const record: TemperatureRecord = {
    id: generateId(),
    date: today,
    temperature: data.temperature,
    recordedBy: data.recordedBy.trim(),
    timestamp: new Date().toLocaleTimeString(),
  };

  patient.temperatureRecords.push(record);

  const streak = computeNoFeverStreak(patient.temperatureRecords);
  if (streak >= CURE_STREAK_DAYS && patient.status === "active") {
    patient.status = "cured";
    patient.curedDate = new Date().toISOString();
  }

  setPatients(patients);
  notifyUpdate();
  return { success: true };
}

export function recordDoctorVisit(data: {
  patientId: string;
  doctorName: string;
  notes: string;
}): { success: boolean; error?: string; warning?: string } {
  const patients = getPatients();
  const patient = patients.find((p) => p.id === data.patientId);
  if (!patient) return { success: false, error: "Patient not found." };
  if (patient.status !== "active")
    return { success: false, error: "Cannot visit a non-active patient." };
  if (!data.doctorName.trim())
    return { success: false, error: "Doctor name is required." };
  if (!data.notes.trim())
    return { success: false, error: "Visit notes are required." };

  const today = todayString();
  const todayTemps = patient.temperatureRecords.filter(
    (r) => r.date === today
  );
  let warning: string | undefined;
  if (todayTemps.length === 0) {
    warning =
      "Warning: Patient's temperature has not been recorded today. You may need to measure it yourself or return later.";
  }

  const todayVisits = patient.doctorVisits.filter((v) => v.date === today);
  if (todayVisits.length > 0) {
    return {
      success: false,
      error: `Doctor already visited today at ${todayVisits[0].timestamp}.`,
    };
  }

  const visit: DoctorVisit = {
    id: generateId(),
    date: today,
    doctorName: data.doctorName.trim(),
    notes: data.notes.trim(),
    timestamp: new Date().toLocaleTimeString(),
  };

  patient.doctorVisits.push(visit);
  setPatients(patients);
  notifyUpdate();
  return { success: true, warning };
}

export function dischargePatient(patientId: string): { success: boolean; error?: string } {
  const patients = getPatients();
  const patient = patients.find((p) => p.id === patientId);
  if (!patient) return { success: false, error: "Patient not found." };
  if (patient.status === "cured") {
    return {
      success: false,
      error: "Patient has already been discharged as cured.",
    };
  }
  if (patient.status === "deceased") {
    return {
      success: false,
      error: "Patient has already been marked as deceased.",
    };
  }
  const streak = computeNoFeverStreak(patient.temperatureRecords);
  if (streak < CURE_STREAK_DAYS) {
    return {
      success: false,
      error: `Patient only has ${streak} consecutive day(s) without fever. ${CURE_STREAK_DAYS} days required for discharge.`,
    };
  }
  patient.status = "cured";
  patient.curedDate = new Date().toISOString();
  setPatients(patients);
  notifyUpdate();
  return { success: true };
}

export function markDeceased(patientId: string): { success: boolean; error?: string } {
  const patients = getPatients();
  const patient = patients.find((p) => p.id === patientId);
  if (!patient) return { success: false, error: "Patient not found." };
  if (patient.status !== "active") {
    return { success: false, error: "Patient is not currently active." };
  }
  patient.status = "deceased";
  patient.deceasedDate = new Date().toISOString();
  setPatients(patients);
  notifyUpdate();
  return { success: true };
}

export function removePatient(patientId: string): { success: boolean; error?: string } {
  const patients = getPatients();
  const idx = patients.findIndex((p) => p.id === patientId);
  if (idx === -1) return { success: false, error: "Patient not found." };
  if (patients[idx].status === "active") {
    return { success: false, error: "Cannot remove an active patient. Discharge or mark as deceased first." };
  }
  patients.splice(idx, 1);
  setPatients(patients);
  notifyUpdate();
  return { success: true };
}

export function getPatientById(id: string): Patient | undefined {
  return getPatients().find((p) => p.id === id);
}

export function getAllPatients(): Patient[] {
  return getPatients();
}

export function getActivePatients(): Patient[] {
  return getPatients().filter((p) => p.status === "active");
}

export function getCuredPatients(): Patient[] {
  return getPatients().filter((p) => p.status === "cured");
}

export function getDischargeEligiblePatients(): Patient[] {
  return getPatients().filter((p) => {
    if (p.status !== "active") return false;
    return computeNoFeverStreak(p.temperatureRecords) >= CURE_STREAK_DAYS;
  });
}

export function getCuredNotRemovedPatients(): Patient[] {
  return getPatients().filter((p) => p.status === "cured");
}

export function getDeceasedPatients(): Patient[] {
  return getPatients().filter((p) => p.status === "deceased");
}

export function getMortalityStats(): {
  mortalityRate: number;
  successRate: number;
  totalCured: number;
  totalDeceased: number;
} {
  const patients = getPatients();
  const totalCured = patients.filter((p) => p.status === "cured").length;
  const totalDeceased = patients.filter((p) => p.status === "deceased").length;
  const total = totalCured + totalDeceased || 1;
  return {
    mortalityRate: (totalDeceased / total) * 100,
    successRate: (totalCured / total) * 100,
    totalCured,
    totalDeceased,
  };
}
