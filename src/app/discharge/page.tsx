"use client";

import { useEffect, useState } from "react";
import {
  getDischargeEligiblePatients,
  getCuredNotRemovedPatients,
  dischargePatient,
  removePatient,
} from "@/lib/store";
import { Patient, CURE_STREAK_DAYS } from "@/lib/types";

export default function DischargePage() {
  const [eligible, setEligible] = useState<Patient[]>([]);
  const [cured, setCured] = useState<Patient[]>([]);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const load = () => {
        setEligible(getDischargeEligiblePatients());
        setCured(getCuredNotRemovedPatients());
      };
      window.addEventListener("quarantine-update", load);
      window.dispatchEvent(new CustomEvent("quarantine-update"));
      return () => window.removeEventListener("quarantine-update", load);
    }
  }, []);

  function handleDischarge(patientId: string) {
    const result = dischargePatient(patientId);
    if (result.success) {
      setMessage({ type: "success", text: "Patient discharged as cured." });
      refresh();
    } else {
      setMessage({ type: "error", text: result.error || "Action failed." });
    }
  }

  function handleRemove(patientId: string) {
    if (!confirm("Remove this patient from the system permanently?")) return;
    const result = removePatient(patientId);
    if (result.success) {
      setMessage({ type: "success", text: "Patient removed from system." });
      refresh();
    } else {
      setMessage({ type: "error", text: result.error || "Action failed." });
    }
  }

  function handleDischargeAll() {
    if (!confirm(`Discharge all ${eligible.length} eligible patients?`)) return;
    let success = 0;
    for (const p of eligible) {
      const r = dischargePatient(p.id);
      if (r.success) success++;
    }
    setMessage({ type: "success", text: `${success} patients discharged.` });
    refresh();
  }

  function handleRemoveAllCured() {
    if (!confirm(`Remove all ${cured.length} discharged patients from the system?`)) return;
    let success = 0;
    for (const p of cured) {
      const r = removePatient(p.id);
      if (r.success) success++;
    }
    setMessage({ type: "success", text: `${success} patients removed from system.` });
    refresh();
  }

  function refresh() {
    setEligible(getDischargeEligiblePatients());
    setCured(getCuredNotRemovedPatients());
  }

  const totalPending = eligible.length + cured.length;

  return (
    <div className="p-6 max-w-4xl">
      <h1 className="text-2xl font-bold mb-2">✅ Discharge Queue</h1>
      <p className="text-sm text-slate-500 mb-6">
        {totalPending > 0
          ? `${totalPending} patient(s) need attention`
          : "All clear — no pending actions"}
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

      {/* Section 1: Ready for Discharge (active with 3-day streak) */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">
            Ready for Discharge{" "}
            <span className="text-sm font-normal text-slate-400">
              ({eligible.length})
            </span>
          </h2>
          {eligible.length > 1 && (
            <button
              onClick={handleDischargeAll}
              className="text-xs px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              Discharge All ({eligible.length})
            </button>
          )}
        </div>

        {eligible.length === 0 ? (
          <div className="bg-white rounded-xl border p-6 text-center text-sm text-slate-400">
            No patients currently eligible. Auto-discharge happens after{" "}
            {CURE_STREAK_DAYS} days without fever.
          </div>
        ) : (
          <div className="space-y-2">
            {eligible.map((p) => {
              const lastTemp = [...p.temperatureRecords]
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                .slice(0, CURE_STREAK_DAYS);
              return (
                <div
                  key={p.id}
                  className="bg-white rounded-xl border p-4 flex items-center justify-between"
                >
                  <div>
                    <h3 className="font-semibold">{p.name}</h3>
                    <p className="text-xs text-slate-500">
                      Room {p.roomNumber} · Admitted{" "}
                      {new Date(p.admissionDate).toLocaleDateString()}
                    </p>
                    <div className="flex gap-1 mt-1 flex-wrap">
                      {lastTemp.map((t) => (
                        <span
                          key={t.id}
                          className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full"
                        >
                          {t.date}: {t.temperature}°C
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={() => handleDischarge(p.id)}
                    className="px-4 py-1.5 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
                  >
                    Discharge
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Section 2: Already Discharged (cured, pending removal) */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">
            Discharged — Remove from System{" "}
            <span className="text-sm font-normal text-slate-400">
              ({cured.length})
            </span>
          </h2>
          {cured.length > 1 && (
            <button
              onClick={handleRemoveAllCured}
              className="text-xs px-3 py-1.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Remove All ({cured.length})
            </button>
          )}
        </div>

        {cured.length === 0 ? (
          <div className="bg-white rounded-xl border p-6 text-center text-sm text-slate-400">
            No discharged patients pending removal.
          </div>
        ) : (
          <div className="space-y-2">
            {cured.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-xl border p-4 flex items-center justify-between"
              >
                <div>
                  <h3 className="font-semibold">{p.name}</h3>
                  <p className="text-xs text-slate-500">
                    Room {p.roomNumber} · Cured on{" "}
                    {p.curedDate
                      ? new Date(p.curedDate).toLocaleDateString()
                      : "—"}
                  </p>
                  <p className="text-xs text-green-600 font-medium mt-1">
                    ✓ Completed treatment — ready for system cleanup
                  </p>
                </div>
                <button
                  onClick={() => handleRemove(p.id)}
                  className="px-4 py-1.5 bg-red-100 text-red-700 rounded-lg text-sm font-medium hover:bg-red-200 transition-colors"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
