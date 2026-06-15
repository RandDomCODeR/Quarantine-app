"use client";

import { useEffect, useState } from "react";
import {
  getDischargeEligiblePatients,
  getCuredNotRemovedPatients,
  dischargePatient,
  removePatient,
} from "@/lib/store";
import { Patient, CURE_STREAK_DAYS } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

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
      if (dischargePatient(p.id).success) success++;
    }
    setMessage({ type: "success", text: `${success} patients discharged.` });
    refresh();
  }

  function handleRemoveAllCured() {
    if (!confirm(`Remove all ${cured.length} discharged patients from the system?`)) return;
    let success = 0;
    for (const p of cured) {
      if (removePatient(p.id).success) success++;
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
    <div className="p-6 max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">✅ Discharge Queue</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {totalPending > 0
            ? `${totalPending} patient(s) need attention`
            : "All clear — no pending actions"}
        </p>
      </div>

      {message && (
        <div
          className={`p-3 rounded-lg text-sm font-medium border ${
            message.type === "success"
              ? "bg-green-100 text-green-800 border-green-200"
              : "bg-red-100 text-red-800 border-red-200"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Ready for Discharge */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Ready for Discharge</CardTitle>
            <CardDescription>
              {eligible.length} patient(s) with {CURE_STREAK_DAYS} days without fever
            </CardDescription>
          </div>
          {eligible.length > 1 && (
            <Button variant="default" size="sm" onClick={handleDischargeAll}>
              Discharge All ({eligible.length})
            </Button>
          )}
        </CardHeader>
        <CardContent>
          {eligible.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No patients currently eligible. Auto-discharge happens after{" "}
              {CURE_STREAK_DAYS} days without fever.
            </p>
          ) : (
            <div className="space-y-2">
              {eligible.map((p) => {
                const lastTemp = [...p.temperatureRecords]
                  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                  .slice(0, CURE_STREAK_DAYS);
                return (
                  <div
                    key={p.id}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div>
                      <p className="font-medium">{p.name}</p>
                      <p className="text-xs text-muted-foreground">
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
                    <Button
                      size="sm"
                      onClick={() => handleDischarge(p.id)}
                    >
                      Discharge
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Remove from System */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Remove from System</CardTitle>
            <CardDescription>
              {cured.length} discharged patient(s) pending cleanup
            </CardDescription>
          </div>
          {cured.length > 1 && (
            <Button variant="destructive" size="sm" onClick={handleRemoveAllCured}>
              Remove All ({cured.length})
            </Button>
          )}
        </CardHeader>
        <CardContent>
          {cured.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No discharged patients pending removal.
            </p>
          ) : (
            <div className="space-y-2">
              {cured.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div>
                    <p className="font-medium">{p.name}</p>
                    <p className="text-xs text-muted-foreground">
                      Room {p.roomNumber} · Cured on{" "}
                      {p.curedDate
                        ? new Date(p.curedDate).toLocaleDateString()
                        : "—"}
                    </p>
                    <p className="text-xs text-green-600 font-medium mt-1">
                      ✓ Completed treatment
                    </p>
                  </div>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleRemove(p.id)}
                  >
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
