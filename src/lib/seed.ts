"use client";

import { Patient } from "./types";

const SEED_KEY = "quarantine_app_seeded_v2";

const samplePatients: Patient[] = [
  {
    id: "p1",
    name: "Priya Sharma",
    age: 34,
    gender: "Female",
    roomNumber: 1,
    admissionDate: "2026-06-08T08:00:00Z",
    status: "active",
    temperatureRecords: [
      { id: "t1", date: "2026-06-08", temperature: 38.5, recordedBy: "Nurse Anjali", timestamp: "08:15 AM" },
      { id: "t2", date: "2026-06-09", temperature: 38.1, recordedBy: "Nurse Anjali", timestamp: "08:20 AM" },
      { id: "t3", date: "2026-06-10", temperature: 37.8, recordedBy: "Nurse Rajesh", timestamp: "09:00 AM" },
      { id: "t4", date: "2026-06-11", temperature: 37.2, recordedBy: "Nurse Anjali", timestamp: "07:55 AM" },
      { id: "t5", date: "2026-06-12", temperature: 36.9, recordedBy: "Nurse Rajesh", timestamp: "08:10 AM" },
      { id: "t6", date: "2026-06-13", temperature: 36.8, recordedBy: "Nurse Anjali", timestamp: "08:05 AM" },
      { id: "t7", date: "2026-06-14", temperature: 36.7, recordedBy: "Nurse Anjali", timestamp: "08:30 AM" },
      { id: "t8", date: "2026-06-15", temperature: 36.6, recordedBy: "Nurse Rajesh", timestamp: "08:00 AM" },
    ],
    doctorVisits: [
      { id: "d1", date: "2026-06-08", doctorName: "Dr. Verma", notes: "Patient presenting with high fever (38.5°C). Prescribed antipyretics. Monitor temperature daily.", timestamp: "10:00 AM" },
      { id: "d2", date: "2026-06-10", doctorName: "Dr. Verma", notes: "Fever reducing. Patient responding well to treatment. Continue current regimen.", timestamp: "10:30 AM" },
      { id: "d3", date: "2026-06-12", doctorName: "Dr. Iyer", notes: "Temperature normalizing. Patient in good spirits. Will evaluate for discharge in 2 days.", timestamp: "11:00 AM" },
      { id: "d4", date: "2026-06-14", doctorName: "Dr. Verma", notes: "Three consecutive days without fever. Patient is ready for discharge. Informing admin.", timestamp: "09:45 AM" },
    ],
  },
  {
    id: "p2",
    name: "Rahul Patel",
    age: 52,
    gender: "Male",
    roomNumber: 2,
    admissionDate: "2026-06-05T10:00:00Z",
    status: "cured",
    curedDate: "2026-06-14T10:00:00Z",
    temperatureRecords: [
      { id: "t9", date: "2026-06-05", temperature: 39.1, recordedBy: "Nurse Rajesh", timestamp: "10:15 AM" },
      { id: "t10", date: "2026-06-06", temperature: 38.8, recordedBy: "Nurse Anjali", timestamp: "08:30 AM" },
      { id: "t11", date: "2026-06-07", temperature: 38.2, recordedBy: "Nurse Rajesh", timestamp: "09:00 AM" },
      { id: "t12", date: "2026-06-08", temperature: 37.9, recordedBy: "Nurse Anjali", timestamp: "08:00 AM" },
      { id: "t13", date: "2026-06-09", temperature: 37.4, recordedBy: "Nurse Rajesh", timestamp: "08:20 AM" },
      { id: "t14", date: "2026-06-10", temperature: 37.1, recordedBy: "Nurse Anjali", timestamp: "08:45 AM" },
      { id: "t15", date: "2026-06-11", temperature: 36.9, recordedBy: "Nurse Rajesh", timestamp: "09:10 AM" },
      { id: "t16", date: "2026-06-12", temperature: 36.8, recordedBy: "Nurse Anjali", timestamp: "08:30 AM" },
      { id: "t17", date: "2026-06-13", temperature: 36.7, recordedBy: "Nurse Rajesh", timestamp: "08:15 AM" },
    ],
    doctorVisits: [
      { id: "d5", date: "2026-06-05", doctorName: "Dr. Iyer", notes: "Severe fever (39.1°C). Started IV fluids and antipyretics. High risk due to age.", timestamp: "11:00 AM" },
      { id: "d6", date: "2026-06-07", doctorName: "Dr. Iyer", notes: "Fever decreasing. Patient stable. Continue monitoring.", timestamp: "10:30 AM" },
      { id: "d7", date: "2026-06-09", doctorName: "Dr. Verma", notes: "Temperature approaching normal. Patient reports feeling much better.", timestamp: "10:00 AM" },
      { id: "d8", date: "2026-06-11", doctorName: "Dr. Verma", notes: "Patient is fever-free for 2 days. One more day to confirm.", timestamp: "09:30 AM" },
      { id: "d9", date: "2026-06-13", doctorName: "Dr. Iyer", notes: "Three consecutive days without fever. Patient discharged as cured.", timestamp: "10:00 AM" },
    ],
  },
  {
    id: "p3",
    name: "Sunita Reddy",
    age: 28,
    gender: "Female",
    roomNumber: 3,
    admissionDate: "2026-06-10T09:00:00Z",
    status: "active",
    temperatureRecords: [
      { id: "t18", date: "2026-06-10", temperature: 38.9, recordedBy: "Nurse Anjali", timestamp: "09:15 AM" },
      { id: "t19", date: "2026-06-11", temperature: 38.4, recordedBy: "Nurse Rajesh", timestamp: "08:30 AM" },
      { id: "t20", date: "2026-06-12", temperature: 38.0, recordedBy: "Nurse Anjali", timestamp: "08:00 AM" },
      { id: "t21", date: "2026-06-13", temperature: 37.8, recordedBy: "Nurse Rajesh", timestamp: "09:00 AM" },
      { id: "t22", date: "2026-06-14", temperature: 37.5, recordedBy: "Nurse Anjali", timestamp: "08:20 AM" },
      { id: "t23", date: "2026-06-15", temperature: 38.1, recordedBy: "Nurse Rajesh", timestamp: "08:10 AM" },
    ],
    doctorVisits: [
      { id: "d10", date: "2026-06-10", doctorName: "Dr. Verma", notes: "High fever upon admission. Started treatment protocol.", timestamp: "10:30 AM" },
      { id: "d11", date: "2026-06-12", doctorName: "Dr. Iyer", notes: "Fever slowly reducing. Continue monitoring.", timestamp: "11:00 AM" },
      { id: "d12", date: "2026-06-14", doctorName: "Dr. Verma", notes: "Temperature at borderline (37.5°C). Almost there.", timestamp: "09:30 AM" },
    ],
  },
  {
    id: "p4",
    name: "Mohan Deshmukh",
    age: 67,
    gender: "Male",
    roomNumber: 4,
    admissionDate: "2026-06-01T07:00:00Z",
    status: "deceased",
    deceasedDate: "2026-06-08T14:00:00Z",
    temperatureRecords: [
      { id: "t24", date: "2026-06-01", temperature: 40.2, recordedBy: "Nurse Rajesh", timestamp: "07:30 AM" },
      { id: "t25", date: "2026-06-02", temperature: 40.0, recordedBy: "Nurse Anjali", timestamp: "08:00 AM" },
      { id: "t26", date: "2026-06-03", temperature: 39.5, recordedBy: "Nurse Rajesh", timestamp: "08:15 AM" },
      { id: "t27", date: "2026-06-04", temperature: 39.8, recordedBy: "Nurse Anjali", timestamp: "08:30 AM" },
      { id: "t28", date: "2026-06-05", temperature: 39.1, recordedBy: "Nurse Rajesh", timestamp: "08:00 AM" },
      { id: "t29", date: "2026-06-06", temperature: 39.4, recordedBy: "Nurse Anjali", timestamp: "08:20 AM" },
      { id: "t30", date: "2026-06-07", temperature: 40.1, recordedBy: "Nurse Rajesh", timestamp: "08:45 AM" },
    ],
    doctorVisits: [
      { id: "d13", date: "2026-06-01", doctorName: "Dr. Iyer", notes: "Critically high fever. Intensive care needed.", timestamp: "09:00 AM" },
      { id: "d14", date: "2026-06-03", doctorName: "Dr. Verma", notes: "Condition deteriorating. Fever not responding to treatment.", timestamp: "10:00 AM" },
      { id: "d15", date: "2026-06-05", doctorName: "Dr. Iyer", notes: "Patient is critical. Exploring alternative treatment options.", timestamp: "10:30 AM" },
      { id: "d16", date: "2026-06-07", doctorName: "Dr. Verma", notes: "Multiple organ failure. Prognosis poor.", timestamp: "11:00 AM" },
    ],
  },
  {
    id: "p5",
    name: "Kavita Nair",
    age: 19,
    gender: "Female",
    roomNumber: 5,
    admissionDate: "2026-06-12T11:00:00Z",
    status: "active",
    temperatureRecords: [
      { id: "t31", date: "2026-06-12", temperature: 38.7, recordedBy: "Nurse Anjali", timestamp: "11:15 AM" },
      { id: "t32", date: "2026-06-13", temperature: 38.0, recordedBy: "Nurse Rajesh", timestamp: "09:00 AM" },
      { id: "t33", date: "2026-06-14", temperature: 37.6, recordedBy: "Nurse Anjali", timestamp: "08:30 AM" },
      { id: "t34", date: "2026-06-15", temperature: 37.1, recordedBy: "Nurse Rajesh", timestamp: "08:00 AM" },
    ],
    doctorVisits: [
      { id: "d17", date: "2026-06-12", doctorName: "Dr. Verma", notes: "New admission. Moderate fever. Started standard treatment.", timestamp: "11:45 AM" },
      { id: "d18", date: "2026-06-14", doctorName: "Dr. Iyer", notes: "Fever reducing well. Young patient responding quickly.", timestamp: "10:00 AM" },
    ],
  },
  {
    id: "p6",
    name: "Arun Joshi",
    age: 45,
    gender: "Male",
    roomNumber: 6,
    admissionDate: "2026-06-11T08:00:00Z",
    status: "active",
    temperatureRecords: [
      { id: "t35", date: "2026-06-11", temperature: 38.3, recordedBy: "Nurse Rajesh", timestamp: "08:30 AM" },
      { id: "t36", date: "2026-06-12", temperature: 37.9, recordedBy: "Nurse Anjali", timestamp: "08:00 AM" },
      { id: "t37", date: "2026-06-13", temperature: 37.3, recordedBy: "Nurse Rajesh", timestamp: "09:00 AM" },
      { id: "t38", date: "2026-06-14", temperature: 36.8, recordedBy: "Nurse Anjali", timestamp: "08:15 AM" },
      { id: "t39", date: "2026-06-15", temperature: 36.7, recordedBy: "Nurse Rajesh", timestamp: "08:30 AM" },
    ],
    doctorVisits: [
      { id: "d19", date: "2026-06-11", doctorName: "Dr. Iyer", notes: "New admission. Moderate fever.", timestamp: "10:00 AM" },
      { id: "d20", date: "2026-06-13", doctorName: "Dr. Verma", notes: "Temperature normalizing. Patient doing well.", timestamp: "09:30 AM" },
      { id: "d21", date: "2026-06-15", doctorName: "Dr. Iyer", notes: "Three days without fever now. Ready for discharge review.", timestamp: "10:00 AM" },
    ],
  },
  {
    id: "p7",
    name: "Lakshmi Krishnan",
    age: 72,
    gender: "Female",
    roomNumber: 7,
    admissionDate: "2026-06-09T07:30:00Z",
    status: "active",
    temperatureRecords: [
      { id: "t40", date: "2026-06-09", temperature: 39.2, recordedBy: "Nurse Anjali", timestamp: "08:00 AM" },
      { id: "t41", date: "2026-06-10", temperature: 39.0, recordedBy: "Nurse Rajesh", timestamp: "08:30 AM" },
      { id: "t42", date: "2026-06-11", temperature: 38.7, recordedBy: "Nurse Anjali", timestamp: "08:00 AM" },
      { id: "t43", date: "2026-06-12", temperature: 38.5, recordedBy: "Nurse Rajesh", timestamp: "09:00 AM" },
      { id: "t44", date: "2026-06-13", temperature: 38.1, recordedBy: "Nurse Anjali", timestamp: "08:20 AM" },
      { id: "t45", date: "2026-06-14", temperature: 37.9, recordedBy: "Nurse Rajesh", timestamp: "08:10 AM" },
      { id: "t46", date: "2026-06-15", temperature: 37.6, recordedBy: "Nurse Anjali", timestamp: "08:00 AM" },
    ],
    doctorVisits: [
      { id: "d22", date: "2026-06-09", doctorName: "Dr. Verma", notes: "Elderly patient with high fever. High risk. Started aggressive treatment.", timestamp: "09:30 AM" },
      { id: "d23", date: "2026-06-11", doctorName: "Dr. Iyer", notes: "Fever persistent but slowly reducing. Monitoring closely.", timestamp: "10:00 AM" },
      { id: "d24", date: "2026-06-13", doctorName: "Dr. Verma", notes: "Still febrile but improving. Elderly patients recovering slower.", timestamp: "09:30 AM" },
    ],
  },
];

export function seedData(): void {
  if (typeof window === "undefined") return;
  const alreadySeeded = localStorage.getItem(SEED_KEY);
  if (alreadySeeded) return;
  localStorage.setItem("quarantine_app_patients", JSON.stringify(samplePatients));
  localStorage.setItem(SEED_KEY, "true");
}
