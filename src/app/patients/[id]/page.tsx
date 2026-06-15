"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  getPatientById,
  dischargePatient,
  markDeceased,
  removePatient,
  computeNoFeverStreak,
} from "@/lib/store";
import { Patient, FEVER_THRESHOLD, CURE_STREAK_DAYS } from "@/lib/types";

export default function PatientDetail() {
  const { id } = useParams<{ id: string }>();
  const [patient, setPatient] = useState<Patient | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && id) {
      const load = () => setPatient(getPatientById(id) || null);
      window.addEventListener("quarantine-update", load);
      window.dispatchEvent(new CustomEvent("quarantine-update"));
      return () => window.removeEventListener("quarantine-update", load);
    }
  }, [id]);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  if (!patient) {
    return (
      <div className="p-6">
        <p className="text-slate-500">Patient not found.</p>
        <Link href="/patients" className="text-blue-600 hover:underline text-sm">
          ← Back to patients
        </Link>
      </div>
    );
  }

  const temps = [...patient.temperatureRecords].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  const visits = [...patient.doctorVisits].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  const streak = computeNoFeverStreak(patient.temperatureRecords);

  function handleDischarge() {
    if (!patient) return;
    const result = dischargePatient(patient.id);
    if (result.success) {
      setMessage({ type: "success", text: "Patient discharged as cured." });
      setPatient(getPatientById(patient.id) || null);
    } else {
      setMessage({ type: "error", text: result.error || "Action failed." });
    }
  }

  function handleMarkDeceased() {
    if (!patient) return;
    const result = markDeceased(patient.id);
    if (result.success) {
      setMessage({
        type: "success",
        text: "Patient marked as deceased.",
      });
      setPatient(getPatientById(patient.id) || null);
    } else {
      setMessage({ type: "error", text: result.error || "Action failed." });
    }
  }

  function handleRemove() {
    if (!patient) return;
    if (!confirm(`Remove ${patient.name} from the system permanently?`)) return;
    const result = removePatient(patient.id);
    if (result.success) {
      setPatient(null);
    } else {
      setMessage({ type: "error", text: result.error || "Action failed." });
    }
  }

  return (
    <div className="p-6 max-w-4xl">
      <Link
        href="/patients"
        className="text-blue-600 hover:underline text-sm mb-4 inline-block"
      >
        ← Back to patients
      </Link>

      {message && (
        <div
          className={`mb-4 p-3 rounded-lg text-sm font-medium ${
            message.type === "success"
              ? "bg-green-100 text-green-800 border border-green-200"
              : "bg-red-100 text-red-800 border border-red-200"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="bg-white rounded-xl border p-6 mb-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold">{patient.name}</h1>
            <p className="text-slate-500 text-sm mt-1">
              Room {patient.roomNumber} · {patient.age} years ·{" "}
              {patient.gender}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Admitted: {new Date(patient.admissionDate).toLocaleDateString()}
            </p>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-sm font-medium ${
              patient.status === "active"
                ? "bg-blue-100 text-blue-700"
                : patient.status === "cured"
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {patient.status.charAt(0).toUpperCase() + patient.status.slice(1)}
          </span>
        </div>

        {patient.status === "active" && (
          <div className="flex gap-3 mt-6">
            <button
              onClick={handleDischarge}
              disabled={streak < CURE_STREAK_DAYS}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                streak >= CURE_STREAK_DAYS
                  ? "bg-green-600 text-white hover:bg-green-700"
                  : "bg-slate-100 text-slate-400 cursor-not-allowed"
              }`}
              title={
                streak < CURE_STREAK_DAYS
                  ? `Needs ${CURE_STREAK_DAYS - streak} more day(s) without fever`
                  : "Discharge this patient"
              }
            >
              Discharge as Cured
              {streak < CURE_STREAK_DAYS && ` (${streak}/${CURE_STREAK_DAYS})`}
            </button>
            <button
              onClick={handleMarkDeceased}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-red-100 text-red-700 hover:bg-red-200 transition-colors"
            >
              Mark Deceased
            </button>
          </div>
        )}

        {patient.status === "cured" && patient.curedDate && (
          <div className="mt-4 flex items-center gap-3">
            <p className="text-sm text-green-600">
              ✓ Discharged as cured on{" "}
              {new Date(patient.curedDate).toLocaleDateString()}
            </p>
            <button
              onClick={handleRemove}
              className="text-xs px-3 py-1 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
            >
              Remove from System
            </button>
          </div>
        )}
        {patient.status === "deceased" && patient.deceasedDate && (
          <div className="mt-4 flex items-center gap-3">
            <p className="text-sm text-red-600">
              ✗ Deceased on{" "}
              {new Date(patient.deceasedDate).toLocaleDateString()}
            </p>
            <button
              onClick={handleRemove}
              className="text-xs px-3 py-1 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
            >
              Remove from System
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border p-5">
          <h2 className="font-semibold mb-4">
            Temperature History ({temps.length})
          </h2>
          {temps.length === 0 ? (
            <p className="text-sm text-slate-400">
              No temperature records yet.
            </p>
          ) : (
            <div className="space-y-2">
              {temps.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 text-sm"
                >
                  <div>
                    <span
                      className={`font-medium ${
                        t.temperature >= FEVER_THRESHOLD
                          ? "text-red-600"
                          : "text-green-600"
                      }`}
                    >
                      {t.temperature}°C
                    </span>
                    <span className="text-slate-400 ml-2">{t.date}</span>
                  </div>
                  <div className="text-xs text-slate-500">
                    {t.recordedBy} · {t.timestamp}
                  </div>
                </div>
              ))}
            </div>
          )}
          {temps.length >= 3 && (
            <div className="mt-3 p-2.5 bg-slate-50 rounded-lg">
              <span className="text-xs text-slate-500">
                No-fever streak:{" "}
              </span>
              <span
                className={`text-sm font-medium ${
                  streak >= CURE_STREAK_DAYS
                    ? "text-green-600"
                    : "text-slate-600"
                }`}
              >
                {streak}/{CURE_STREAK_DAYS} days
              </span>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border p-5">
          <h2 className="font-semibold mb-4">
            Doctor Visits ({visits.length})
          </h2>
          {visits.length === 0 ? (
            <p className="text-sm text-slate-400">No doctor visits yet.</p>
          ) : (
            <div className="space-y-3">
              {visits.map((v) => (
                <div
                  key={v.id}
                  className="p-3 rounded-lg bg-slate-50 text-sm"
                >
                  <div className="flex justify-between text-xs text-slate-500 mb-1">
                    <span>
                      {v.date} · {v.timestamp}
                    </span>
                    <span className="font-medium">{v.doctorName}</span>
                  </div>
                  <p className="text-slate-700 text-xs whitespace-pre-wrap">
                    {v.notes}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
