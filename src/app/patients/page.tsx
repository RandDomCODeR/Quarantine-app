"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getAllPatients, computeNoFeverStreak, removePatient } from "@/lib/store";
import { Patient, CURE_STREAK_DAYS } from "@/lib/types";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Filter = "all" | "active" | "cured" | "deceased";

const statusStyles: Record<string, string> = {
  active: "bg-blue-100 text-blue-700 hover:bg-blue-100",
  cured: "bg-green-100 text-green-700 hover:bg-green-100",
  deceased: "bg-red-100 text-red-700 hover:bg-red-100",
};

export default function PatientList() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const load = () => setPatients(getAllPatients());
      window.addEventListener("quarantine-update", load);
      window.dispatchEvent(new CustomEvent("quarantine-update"));
      return () => window.removeEventListener("quarantine-update", load);
    }
  }, []);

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
    <div className="p-6 max-w-6xl space-y-4">
      <h1 className="text-2xl font-bold">Patients</h1>

      <div className="flex flex-wrap gap-2">
        {(["all", "active", "cured", "deceased"] as Filter[]).map((f) => (
          <Button
            key={f}
            variant={filter === f ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter(f)}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)} ({counts[f]})
          </Button>
        ))}
      </div>

      <Input
        placeholder="Search by name or room number..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="max-w-md"
      />

      {filtered.length === 0 ? (
        <p className="text-muted-foreground text-sm">No patients found.</p>
      ) : (
        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Room</TableHead>
                <TableHead>Age/Gender</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last Temp</TableHead>
                <TableHead>Streak</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((p) => {
                const streak = computeNoFeverStreak(p.temperatureRecords);
                const lastTemp = [...p.temperatureRecords].sort(
                  (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
                )[0];
                return (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.name}</TableCell>
                    <TableCell>{p.roomNumber}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {p.age} / {p.gender}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={statusStyles[p.status]}
                      >
                        {p.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {lastTemp
                        ? `${lastTemp.temperature}°C (${lastTemp.date})`
                        : "—"}
                    </TableCell>
                    <TableCell>
                      {p.status === "active" ? (
                        <span
                          className={
                            streak >= CURE_STREAK_DAYS
                              ? "text-green-600 font-medium"
                              : "text-muted-foreground"
                          }
                        >
                          {streak}/{CURE_STREAK_DAYS} days
                        </span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="flex gap-2">
                      <Link
                        href={`/patients/${p.id}`}
                        className="text-sm text-primary hover:underline px-0"
                      >
                        View
                      </Link>
                      {p.status !== "active" && (
                        <Button
                          variant="link"
                          size="sm"
                          className="px-0 text-destructive"
                          onClick={() => {
                            if (confirm(`Remove ${p.name} from system?`)) {
                              removePatient(p.id);
                              setPatients(getAllPatients());
                            }
                          }}
                        >
                          Remove
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
