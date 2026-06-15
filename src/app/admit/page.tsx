"use client";

import { useEffect, useState } from "react";
import { admitPatient, getAvailableRooms } from "@/lib/store";

export default function AdmitPage() {
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("Male");
  const [roomNumber, setRoomNumber] = useState("");
  const [availableRooms, setAvailableRooms] = useState<number[]>([]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const load = () => setAvailableRooms(getAvailableRooms());
      window.addEventListener("quarantine-update", load);
      window.dispatchEvent(new CustomEvent("quarantine-update"));
      return () => window.removeEventListener("quarantine-update", load);
    }
  }, []);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);

    if (!name.trim()) {
      setMessage({ type: "error", text: "Patient name is required." });
      return;
    }

    const ageNum = parseInt(age);
    if (isNaN(ageNum) || ageNum < 0 || ageNum > 150) {
      setMessage({
        type: "error",
        text: "Age must be between 0 and 150.",
      });
      return;
    }

    const roomNum = parseInt(roomNumber);
    if (isNaN(roomNum) || roomNum < 1 || roomNum > 74) {
      setMessage({
        type: "error",
        text: "Room number must be between 1 and 74.",
      });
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
    <div className="p-6 max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">➕ Admit New Patient</h1>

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

      <div className="bg-white rounded-xl border p-6">
        <div className="mb-6 p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
          {availableRooms.length > 0
            ? `Available rooms: ${availableRooms.length} (choose from the list below)`
            : "⚠ No rooms available. Facility is at full capacity."}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              Patient Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full name"
              className="w-full px-3 py-2 border rounded-lg text-sm"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Age <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                max="150"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="e.g. 45"
                className="w-full px-3 py-2 border rounded-lg text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Gender <span className="text-red-500">*</span>
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-sm"
                required
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Room Number (1–74) <span className="text-red-500">*</span>
            </label>
            <select
              value={roomNumber}
              onChange={(e) => setRoomNumber(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm"
              required
            >
              <option value="">— Select a room —</option>
              {availableRooms.map((r) => (
                <option key={r} value={r}>
                  Room {r}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={loading || availableRooms.length === 0}
            className="w-full py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {loading ? "Admitting..." : "Admit Patient"}
          </button>
        </form>
      </div>
    </div>
  );
}
