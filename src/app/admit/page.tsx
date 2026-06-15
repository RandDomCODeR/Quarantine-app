"use client";

import { useEffect, useState } from "react";
import { admitPatient, getAvailableRooms } from "@/lib/store";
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

export default function AdmitPage() {
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("Male");
  const [roomNumber, setRoomNumber] = useState("");
  const [availableRooms, setAvailableRooms] = useState<number[]>([]);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const load = () => setAvailableRooms(getAvailableRooms());
      window.addEventListener("quarantine-update", load);
      window.dispatchEvent(new CustomEvent("quarantine-update"));
      return () => window.removeEventListener("quarantine-update", load);
    }
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);

    if (!name.trim()) {
      setMessage({ type: "error", text: "Patient name is required." });
      return;
    }

    const ageNum = parseInt(age);
    if (isNaN(ageNum) || ageNum < 0 || ageNum > 150) {
      setMessage({ type: "error", text: "Age must be between 0 and 150." });
      return;
    }

    const roomNum = parseInt(roomNumber);
    if (isNaN(roomNum) || roomNum < 1 || roomNum > 74) {
      setMessage({ type: "error", text: "Room number must be between 1 and 74." });
      return;
    }

    setLoading(true);
    const result = admitPatient({
      name: name.trim(),
      age: ageNum,
      gender,
      roomNumber: roomNum,
    });

    if (result.success) {
      setMessage({
        type: "success",
        text: `${name} admitted to Room ${roomNum} successfully!`,
      });
      setName("");
      setAge("");
      setGender("Male");
      setRoomNumber("");
    } else {
      setMessage({ type: "error", text: result.error || "Admission failed." });
    }
    setLoading(false);
  }

  return (
    <div className="p-6 max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">➕ Admit New Patient</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Register a new patient and assign a room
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
          <CardTitle>Patient Details</CardTitle>
          <CardDescription>
            {availableRooms.length > 0
              ? `Available rooms: ${availableRooms.length}`
              : "⚠ No rooms available. Facility is at full capacity."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Patient Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="age">Age</Label>
                <Input
                  id="age"
                  type="number"
                  min="0"
                  max="150"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="e.g. 45"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="gender">Gender</Label>
                <Select value={gender} onValueChange={(v) => v && setGender(v)}>
                  <SelectTrigger id="gender">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="room">Room Number (1–74)</Label>
              <Select value={roomNumber} onValueChange={(v) => v && setRoomNumber(v)}>
                <SelectTrigger id="room">
                  <SelectValue placeholder="Select a room" />
                </SelectTrigger>
                <SelectContent>
                  {availableRooms.map((r) => (
                    <SelectItem key={r} value={String(r)}>
                      Room {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button
              type="submit"
              disabled={loading || availableRooms.length === 0}
              className="w-full"
            >
              {loading ? "Admitting..." : "Admit Patient"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
