"use client";

import { useEffect, useState } from "react";
import { getActivePatients, recordTemperature } from "@/lib/store";
import { Patient } from "@/lib/types";

export default function NursePage() {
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
  const [temperature, setTemperature] = useState("");
  const [nurseName, setNurseName] = useState("");
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);

    if (!selectedId) {
      setMessage({ type: "error", text: "Please select a patient." });
      return;
    }

    const temp = parseFloat(temperature);
    if (isNaN(temp)) {
      setMessage({
        type: "error",
        text: "Please enter a valid temperature.",
      });
      return;
    }

    setLoading(true);
    const result = recordTemperature({
      patientId: selectedId,
      temperature: temp,
      recordedBy: nurseName,
    });

    if (result.success) {
      setMessage({ type: "success", text: "Temperature recorded successfully!" });
      setTemperature("");
      setPatients(getActivePatients());
    } else {
      setMessage({ type: "error", text: result.error || "Failed to record." });
    }
    setLoading(false);
  }

  return (
    <div className="p-6 max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">🌡️ Record Temperature</h1>
      <p className="text-sm text-slate-500 mb-6">
        Select a patient and record their daily temperature reading.
      </p>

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
          {selectedId && (
            <p className="text-xs text-slate-400 mt-1">
              Selected: {patients.find((p) => p.id === selectedId)?.name}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Temperature (°C) <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            step="0.1"
            min="34"
            max="42"
            value={temperature}
            onChange={(e) => setTemperature(e.target.value)}
            placeholder="e.g. 37.2"
            className="w-full px-3 py-2 border rounded-lg text-sm"
            required
          />
          <p className="text-xs text-slate-400 mt-1">
            Valid range: 34°C – 42°C
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Nurse Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={nurseName}
            onChange={(e) => setNurseName(e.target.value)}
            placeholder="e.g. Nurse Sarah"
            className="w-full px-3 py-2 border rounded-lg text-sm"
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {loading ? "Recording..." : "Record Temperature"}
        </button>
      </form>

      {patients.length === 0 && (
        <p className="mt-4 text-sm text-slate-500">
          No active patients. Admit a patient first.
        </p>
      )}
    </div>
  );
}
