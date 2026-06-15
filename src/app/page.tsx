"use client";

import { useEffect, useState } from "react";
import { seedData } from "@/lib/seed";
import {
  getAllPatients,
  getActivePatients,
  getCuredPatients,
  getDeceasedPatients,
  getDischargeEligiblePatients,
  getMortalityStats,
} from "@/lib/store";
import { MAX_ROOMS } from "@/lib/types";

function computeStats() {
  const all = getAllPatients();
  const active = getActivePatients();
  const cured = getCuredPatients();
  const deceased = getDeceasedPatients();
  const dischargeReady = getDischargeEligiblePatients();
  const mStats = getMortalityStats();
  const today = new Date().toISOString().slice(0, 10);

  let todayTemps = 0;
  let todayVisits = 0;
  for (const p of all) {
    if (p.temperatureRecords.some((r) => r.date === today)) todayTemps++;
    if (p.doctorVisits.some((v) => v.date === today)) todayVisits++;
  }

  const noTempToday = active.filter(
    (p) => !p.temperatureRecords.some((r) => r.date === today)
  );
  const noVisitToday = active.filter(
    (p) => !p.doctorVisits.some((v) => v.date === today)
  );

  const attention: { id: string; name: string; room: number; issue: string }[] = [];
  for (const p of active) {
    const lastDay = [...p.temperatureRecords].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    )[0];
    const daysSinceTemp = lastDay
      ? Math.floor((Date.now() - new Date(lastDay.date).getTime()) / 86400000)
      : 99;
    if (daysSinceTemp > 1) {
      attention.push({
        id: p.id,
        name: p.name,
        room: p.roomNumber,
        issue: `No temp for ${daysSinceTemp} day(s)`,
      });
    }
  }

  return {
    stats: {
      total: all.length,
      active: active.length,
      cured: cured.length,
      deceased: deceased.length,
      dischargeReady: dischargeReady.length,
      mortalityRate: mStats.mortalityRate,
      successRate: mStats.successRate,
      todayTemps,
      todayVisits,
      noTempToday: noTempToday.length,
      noVisitToday: noVisitToday.length,
    },
    attention: attention.slice(0, 5),
    mortalityWarning: mStats.mortalityRate > 15,
  };
}

export default function Dashboard() {
  const [data, setData] = useState<ReturnType<typeof computeStats> | null>(null);

  useEffect(() => {
    seedData();
    if (typeof window !== "undefined") {
      const onUpdate = () => setData(computeStats());
      window.addEventListener("quarantine-update", onUpdate);
      window.dispatchEvent(new CustomEvent("quarantine-update"));
      return () => window.removeEventListener("quarantine-update", onUpdate);
    }
  }, []);

  if (!data) {
    return (
      <div className="p-6 max-w-6xl">
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
        <p className="text-slate-400">Loading dashboard data...</p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl">
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>

      {data.mortalityWarning && data.stats.total > 0 && (
        <div className="mb-6 p-4 bg-red-100 border border-red-300 rounded-xl text-red-800 font-medium">
          ⚠ Mortality rate is {data.stats.mortalityRate.toFixed(1)}% — above the
          expected 15% threshold. Review treatment protocols.
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Total Patients"
          value={data.stats.total}
          sub={`Capacity: ${data.stats.active}/${MAX_ROOMS}`}
          color="slate"
        />
        <StatCard
          label="Active"
          value={data.stats.active}
          sub={`${data.stats.dischargeReady} ready for discharge`}
          color="blue"
        />
        <StatCard
          label="Cured"
          value={data.stats.cured}
          sub={`${data.stats.successRate.toFixed(1)}% success rate`}
          color="green"
        />
        <StatCard
          label="Deceased"
          value={data.stats.deceased}
          sub={`${data.stats.mortalityRate.toFixed(1)}% mortality rate`}
          color="red"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border p-5">
          <h2 className="font-semibold text-lg mb-4">Today&apos;s Activity</h2>
          <div className="space-y-3">
            <ActivityRow
              label="Temperatures recorded"
              done={data.stats.todayTemps}
              total={data.stats.active}
            />
            <ActivityRow
              label="Doctor visits completed"
              done={data.stats.todayVisits}
              total={data.stats.active}
            />
          </div>
          {(data.stats.noTempToday > 0 || data.stats.noVisitToday > 0) && (
            <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-800">
              {data.stats.noTempToday > 0 && (
                <p>{data.stats.noTempToday} patient(s) need temperature reading today</p>
              )}
              {data.stats.noVisitToday > 0 && (
                <p>{data.stats.noVisitToday} patient(s) need doctor visit today</p>
              )}
            </div>
          )}
        </div>

        {data.attention.length > 0 && (
          <div className="bg-white rounded-xl border p-5">
            <h2 className="font-semibold text-lg mb-4">Needs Attention</h2>
            <div className="space-y-2">
              {data.attention.map((item) => (
                <a
                  key={item.id}
                  href={`/patients/${item.id}`}
                  className="block p-3 bg-red-50 border border-red-200 rounded-lg text-sm hover:bg-red-100 transition-colors"
                >
                  <span className="font-medium">{item.name}</span> (Room{" "}
                  {item.room})
                  <span className="block text-red-600 text-xs mt-1">
                    {item.issue}
                  </span>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  sub,
  color,
}: {
  label: string;
  value: number;
  sub: string;
  color: string;
}) {
  const colors: Record<string, string> = {
    slate: "bg-slate-50 border-slate-200",
    blue: "bg-blue-50 border-blue-200",
    green: "bg-green-50 border-green-200",
    red: "bg-red-50 border-red-200",
  };
  return (
    <div className={`rounded-xl border p-4 ${colors[color] || colors.slate}`}>
      <div className="text-3xl font-bold">{value}</div>
      <div className="text-sm text-slate-600 mt-1">{label}</div>
      <div className="text-xs text-slate-500 mt-1">{sub}</div>
    </div>
  );
}

function ActivityRow({
  label,
  done,
  total,
}: {
  label: string;
  done: number;
  total: number;
}) {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span>{label}</span>
        <span className="font-medium">
          {done}/{total}
        </span>
      </div>
      <div className="w-full bg-slate-100 rounded-full h-2">
        <div
          className="bg-blue-500 h-2 rounded-full transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
