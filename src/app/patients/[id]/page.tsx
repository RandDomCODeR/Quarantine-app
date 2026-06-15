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
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function PatientDetail() {
  const { id } = useParams<{ id: string }>();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && id) {
      const load = () => setPatient(getPatientById(id) || null);
      window.addEventListener("quarantine-update", load);
      window.dispatchEvent(new CustomEvent("quarantine-update"));
      return () => window.removeEventListener("quarantine-update", load);
    }
  }, [id]);

  if (!patient) {
    return (
      <div className="p-6">
        <p className="text-muted-foreground">Patient not found.</p>
        <Link href="/patients" className="text-sm text-primary hover:underline">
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
      setMessage({ type: "success", text: "Patient marked as deceased." });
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

  const statusStyles: Record<string, string> = {
    active: "bg-blue-100 text-blue-700",
    cured: "bg-green-100 text-green-700",
    deceased: "bg-red-100 text-red-700",
  };

  return (
    <div className="p-6 max-w-4xl space-y-6">
      <Link href="/patients" className="text-sm text-primary hover:underline inline-block">
        ← Back to patients
      </Link>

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

      <Card>
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold">{patient.name}</h1>
              <p className="text-muted-foreground text-sm mt-1">
                Room {patient.roomNumber} · {patient.age} years ·{" "}
                {patient.gender}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Admitted: {new Date(patient.admissionDate).toLocaleDateString()}
              </p>
            </div>
            <Badge variant="outline" className={statusStyles[patient.status]}>
              {patient.status.charAt(0).toUpperCase() + patient.status.slice(1)}
            </Badge>
          </div>

          {patient.status === "active" && (
            <div className="flex gap-3 mt-6">
              <Button
                onClick={handleDischarge}
                disabled={streak < CURE_STREAK_DAYS}
                title={
                  streak < CURE_STREAK_DAYS
                    ? `Needs ${CURE_STREAK_DAYS - streak} more day(s) without fever`
                    : "Discharge this patient"
                }
              >
                Discharge as Cured
                {streak < CURE_STREAK_DAYS && ` (${streak}/${CURE_STREAK_DAYS})`}
              </Button>
              <Button variant="destructive" onClick={handleMarkDeceased}>
                Mark Deceased
              </Button>
            </div>
          )}

          {patient.status === "cured" && patient.curedDate && (
            <div className="mt-4 flex items-center gap-3">
              <p className="text-sm text-green-600">
                ✓ Discharged as cured on{" "}
                {new Date(patient.curedDate).toLocaleDateString()}
              </p>
              <Button variant="destructive" size="sm" onClick={handleRemove}>
                Remove from System
              </Button>
            </div>
          )}
          {patient.status === "deceased" && patient.deceasedDate && (
            <div className="mt-4 flex items-center gap-3">
              <p className="text-sm text-red-600">
                ✗ Deceased on{" "}
                {new Date(patient.deceasedDate).toLocaleDateString()}
              </p>
              <Button variant="destructive" size="sm" onClick={handleRemove}>
                Remove from System
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Temperature History ({temps.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {temps.length === 0 ? (
              <p className="text-sm text-muted-foreground">No temperature records yet.</p>
            ) : (
              <div className="space-y-2">
                {temps.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-muted text-sm"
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
                      <span className="text-muted-foreground ml-2">{t.date}</span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {t.recordedBy} · {t.timestamp}
                    </div>
                  </div>
                ))}
              </div>
            )}
            {temps.length >= 3 && (
              <div className="mt-3 p-2.5 bg-muted rounded-lg">
                <span className="text-xs text-muted-foreground">No-fever streak: </span>
                <span
                  className={`text-sm font-medium ${
                    streak >= CURE_STREAK_DAYS ? "text-green-600" : "text-foreground"
                  }`}
                >
                  {streak}/{CURE_STREAK_DAYS} days
                </span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Doctor Visits ({visits.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {visits.length === 0 ? (
              <p className="text-sm text-muted-foreground">No doctor visits yet.</p>
            ) : (
              <div className="space-y-3">
                {visits.map((v) => (
                  <div key={v.id} className="p-3 rounded-lg bg-muted text-sm">
                    <div className="flex justify-between text-xs text-muted-foreground mb-1">
                      <span>{v.date} · {v.timestamp}</span>
                      <span className="font-medium">{v.doctorName}</span>
                    </div>
                    <p className="text-foreground text-xs whitespace-pre-wrap">
                      {v.notes}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
