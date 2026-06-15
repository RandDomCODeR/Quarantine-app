"use client";

import { useEffect, useState } from "react";
import { getActivePatients, recordTemperature } from "@/lib/store";
import { Patient } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function NursePage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [temperature, setTemperature] = useState("");
  const [nurseName, setNurseName] = useState("");
  const [message, setMessage] = useState<{
    type: "success" | "error";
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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);

    if (!selectedId) {
      setMessage({ type: "error", text: "Please select a patient." });
      return;
    }

    const temp = parseFloat(temperature);
    if (isNaN(temp)) {
      setMessage({ type: "error", text: "Please enter a valid temperature." });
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
    <div className="p-6 max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">🌡️ Record Temperature</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Select a patient and record their daily temperature reading.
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

      <Card>
        <CardHeader>
          <CardTitle>Temperature Reading</CardTitle>
          <CardDescription>
            Enter the patient&apos;s temperature for today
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

            <div className="space-y-2">
              <Label htmlFor="temp">Temperature (°C)</Label>
              <Input
                id="temp"
                type="number"
                step="0.1"
                min="34"
                max="42"
                value={temperature}
                onChange={(e) => setTemperature(e.target.value)}
                placeholder="e.g. 37.2"
                required
              />
              <p className="text-xs text-muted-foreground">
                Valid range: 34°C – 42°C
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="nurse">Nurse Name</Label>
              <Input
                id="nurse"
                value={nurseName}
                onChange={(e) => setNurseName(e.target.value)}
                placeholder="e.g. Nurse Sarah"
                required
              />
            </div>

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? "Recording..." : "Record Temperature"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {patients.length === 0 && (
        <p className="text-sm text-muted-foreground">
          No active patients. Admit a patient first.
        </p>
      )}
    </div>
  );
}
