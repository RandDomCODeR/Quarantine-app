"use client";

import { useEffect, useState } from "react";
import { getActivePatients, recordDoctorVisit } from "@/lib/store";
import { Patient } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function DoctorPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [doctorName, setDoctorName] = useState("");
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState<{
    type: "success" | "error" | "warning";
    text: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const load = () => setPatients(getActivePatients());
      window.addEventListener("quarantine-update", load);
      window.dispatchEvent(new CustomEvent("quarantine-update"));
      return () => window.removeEventListener("quarantine-update", load);
    }
  }, []);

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
    <div className="p-6 max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">🩺 Doctor Visit</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Record a doctor visit with treatment notes for a patient.
        </p>
      </div>

      {message && (
        <div
          className={`p-3 rounded-lg text-sm font-medium border ${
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

      <Card>
        <CardHeader>
          <CardTitle>Record Visit</CardTitle>
          <CardDescription>
            Enter examination details and treatment notes
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="patient">Patient</Label>
              <Select value={selectedId} onValueChange={(v) => v && setSelectedId(v)}>
                <SelectTrigger id="patient">
                  <SelectValue placeholder="Select a patient" />
                </SelectTrigger>
                <SelectContent>
                  {patients.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name} (Room {p.roomNumber})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedPatient && (
              <div className="p-3 bg-muted rounded-lg text-sm">
                <p>
                  <span className="font-medium">{selectedPatient.name}</span> · Room{" "}
                  {selectedPatient.roomNumber}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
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

            <div className="space-y-2">
              <Label htmlFor="doctor">Doctor Name</Label>
              <Input
                id="doctor"
                value={doctorName}
                onChange={(e) => setDoctorName(e.target.value)}
                placeholder="e.g. Dr. Smith"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Visit Notes</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Diagnosis, treatment administered, observations..."
                rows={4}
                required
              />
            </div>

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? "Recording..." : "Record Visit"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
