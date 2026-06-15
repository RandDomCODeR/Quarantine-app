"use client";

import { useEffect, useState } from "react";
import { getAllPatients, computeNoFeverStreak, removePatient } from "@/lib/store";
import { Patient, CURE_STREAK_DAYS } from "@/lib/types";

type Filter = "all" | "active" | "cured" | "deceased";

export default function PatientList() {
  const [patients, setPatients] = useState<Patient[]>([]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const load = () => setPatients(getAllPatients());
      window.addEventListener("quarantine-update", load);
      window.dispatchEvent(new CustomEvent("quarantine-update"));
      return () => window.removeEventListener("quarantine-update", load);
    }
  }, []);
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");

  const filtered = patients
    .filter((p) => filter === "all" || p.status === filter)
    .filter(
      (p) =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.roomNumber.toString().includes(search)
    );

  const counts = {
    all: patients.length,
    active: patients.filter((p) => p.status === "active").length,
    cured: patients.filter((p) => p.status === "cured").length,
    deceased: patients.filter((p) => p.status === "deceased").length,
  };

  return (
    <div className="p-6 max-w-6xl">
      <h1 className="text-2xl font-bold mb-6">Patients</h1>

      <div className="flex flex-wrap gap-2 mb-4">
        {(["all", "active", "cured", "deceased"] as Filter[]).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              filter === f
                ? "bg-blue-600 text-white"
                : "bg-white border text-slate-600 hover:bg-slate-50"
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)} ({counts[f]})
          </button>
        ))}
      </div>

      <input
        type="text"
        placeholder="Search by name or room number..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full max-w-md px-4 py-2 border rounded-lg text-sm mb-6"
      />

      {filtered.length === 0 ? (
        <p className="text-slate-500 text-sm">No patients found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-slate-500">
                <th className="pb-3 pr-4 font-medium">Name</th>
                <th className="pb-3 pr-4 font-medium">Room</th>
                <th className="pb-3 pr-4 font-medium">Age/Gender</th>
                <th className="pb-3 pr-4 font-medium">Status</th>
                <th className="pb-3 pr-4 font-medium">Last Temp</th>
                <th className="pb-3 pr-4 font-medium">Streak</th>
                <th className="pb-3 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const streak = computeNoFeverStreak(p.temperatureRecords);
                const lastTemp = [...p.temperatureRecords].sort(
                  (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
                )[0];
                return (
                  <tr key={p.id} className="border-b last:border-0 hover:bg-slate-50">
                    <td className="py-3 pr-4 font-medium">{p.name}</td>
                    <td className="py-3 pr-4">{p.roomNumber}</td>
                    <td className="py-3 pr-4 text-slate-600">
                      {p.age} / {p.gender}
                    </td>
                    <td className="py-3 pr-4">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="py-3 pr-4 text-slate-600">
                      {lastTemp
                        ? `${lastTemp.temperature}°C (${lastTemp.date})`
                        : "—"}
                    </td>
                    <td className="py-3 pr-4">
                      {p.status === "active" ? (
                        <span
                          className={
                            streak >= CURE_STREAK_DAYS
                              ? "text-green-600 font-medium"
                              : "text-slate-600"
                          }
                        >
                          {streak}/{CURE_STREAK_DAYS} days
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="py-3 flex gap-2">
                      <a
                        href={`/patients/${p.id}`}
                        className="text-blue-600 hover:underline text-xs"
                      >
                        View
                      </a>
                      {p.status !== "active" && (
                        <button
                          onClick={() => {
                            if (confirm(`Remove ${p.name} from system?`)) {
                              removePatient(p.id);
                              setPatients(getAllPatients());
                            }
                          }}
                          className="text-red-600 hover:underline text-xs"
                        >
                          Remove
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    active: "bg-blue-100 text-blue-700",
    cured: "bg-green-100 text-green-700",
    deceased: "bg-red-100 text-red-700",
  };
  return (
    <span
      className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${
        styles[status] || "bg-slate-100 text-slate-600"
      }`}
    >
      {status}
    </span>
  );
}
