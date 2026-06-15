"use client";

import { useEffect, useState } from "react";
import { getActivePatients, recordDoctorVisit } from "@/lib/store";
import { Patient } from "@/lib/types";

export default function DoctorPage() {
  const [patients, setPatients] = useState<Patient[]>([]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const load = () => setPatients(getActivePatients());
      window.addEventListener("quarantine-update", load);
      window.dispatchEvent(new CustomEvent("quarantine-update"));
      return () => window.removeEventListener("quarantine-update", load);
    }
  }, []);
  const [selectedId, setSelectedId] = useState("");
  const [doctorName, setDoctorName] = useState("");
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState<{
    type: "success" | "error" | "warning";
    text: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  const selectedPatient = patients.find((p) => p.id === selectedId);
  const today = new Date().toISOString().slice(0, 10);
  const hasTodayTemp = selectedPatient?.temperatureRecords.some(
    (r) => r.date === today
  );
  const lastTemp = selectedPatient
    ? [...selectedPatient.temperatureRecords].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      )[0]
    : null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);

    if (!selectedId) {
      setMessage({ type: "error", text: "Please select a patient." });
      return;
    }

    setLoading(true);
    const result = recordDoctorVisit({
      patientId: selectedId,
      doctorName,
      notes,
    });

    if (result.success) {
      const text = "Visit recorded successfully!";
      if (result.warning) {
        setMessage({ type: "warning", text: text + " " + result.warning });
      } else {
        setMessage({ type: "success", text });
      }
      setNotes("");
      setPatients(getActivePatients());
    } else {
      setMessage({ type: "error", text: result.error || "Failed to record." });
    }
    setLoading(false);
  }

  return (
    <div className="p-6 max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">🩺 Doctor Visit</h1>
      <p className="text-sm text-slate-500 mb-6">
        Record a doctor visit with treatment notes for a patient.
      </p>

      {message && (
        <div
          className={`mb-4 p-3 rounded-lg text-sm font-medium border ${
            message.type === "success"
              ? "bg-green-100 text-green-800 border-green-200"
              : message.type === "warning"
              ? "bg-amber-100 text-amber-800 border-amber-200"
              : "bg-red-100 text-red-800 border-red-200"
          }`}
        >
          {message.text}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl border p-6 space-y-4"
      >
        <div>
          <label className="block text-sm font-medium mb-1">
            Patient <span className="text-red-500">*</span>
          </label>
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg text-sm"
            required
          >
            <option value="">— Select a patient —</option>
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} (Room {p.roomNumber})
              </option>
            ))}
          </select>
        </div>

        {selectedPatient && (
          <div className="p-3 bg-slate-50 rounded-lg text-sm">
            <p>
              <span className="font-medium">{selectedPatient.name}</span> · Room{" "}
              {selectedPatient.roomNumber}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {hasTodayTemp
                ? `✓ Temperature recorded today: ${lastTemp?.temperature}°C`
                : lastTemp
                ? `Last temp: ${lastTemp.temperature}°C on ${lastTemp.date}`
                : "No temperature records yet"}
            </p>
            {!hasTodayTemp && (
              <p className="text-xs text-amber-600 mt-1 font-medium">
                ⚠ Temperature not yet recorded today
              </p>
            )}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium mb-1">
            Doctor Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={doctorName}
            onChange={(e) => setDoctorName(e.target.value)}
            placeholder="e.g. Dr. Smith"
            className="w-full px-3 py-2 border rounded-lg text-sm"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Visit Notes <span className="text-red-500">*</span>
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Diagnosis, treatment administered, observations..."
            rows={4}
            className="w-full px-3 py-2 border rounded-lg text-sm resize-none"
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {loading ? "Recording..." : "Record Visit"}
        </button>
      </form>
    </div>
  );
}
