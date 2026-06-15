export type PatientStatus = "active" | "cured" | "deceased";

export interface TemperatureRecord {
  id: string;
  date: string;
  temperature: number;
  recordedBy: string;
  timestamp: string;
}

export interface DoctorVisit {
  id: string;
  date: string;
  doctorName: string;
  notes: string;
  timestamp: string;
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: string;
  roomNumber: number;
  admissionDate: string;
  status: PatientStatus;
  temperatureRecords: TemperatureRecord[];
  doctorVisits: DoctorVisit[];
  curedDate?: string;
  deceasedDate?: string;
}

export const MAX_ROOMS = 74;
export const FEVER_THRESHOLD = 37.5;
export const CURE_STREAK_DAYS = 3;
export const EXPECTED_MORTALITY_RATE = 0.15;
export const MIN_TEMP = 34;
export const MAX_TEMP = 42;
