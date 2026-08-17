"use client";

import { useEffect, useState } from "react";
import { HeartPulse } from "lucide-react";
import { TopNav } from "@/components/TopNav";
import { Kpi } from "@/components/Kpi";
import { StatusDot } from "@/components/Badge";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton } from "@/components/Skeleton";
import { api, HealthResource } from "@/lib/api";

function MetricBar({ label, value }: { label: string; value: number }) {
  const color = value >= 80 ? "bg-rose-400" : value >= 60 ? "bg-amber-400" : "bg-cyan-400";
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs text-gray-500">
        <span>{label}</span>
        <span className="tabular-nums text-gray-400">{value}%</span>
      </div>
      <div className="h-1.5 rounded-full bg-base-800 overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${Math.min(value, 100)}%` }} />
      </div>
    </div>
  );
}

export default function HealthClient() {
  const [resources, setResources] = useState<HealthResource[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.healthResources().then(setResources).catch((e) => setError(String(e.message || e)));
  }, []);

  if (error) {
    return (
      <>
        <TopNav title="Health" subtitle="Infrastructure health monitoring." />
        <div className="p-6 lg:p-8">
          <ErrorState error={error} />
        </div>
      </>
    );
  }

  const healthy = resources?.filter((r) => r.status === "Healthy").length ?? 0;
  const degraded = resources?.filter((r) => r.status === "Degraded").length ?? 0;
  const unhealthy = resources?.filter((r) => r.status === "Unhealthy").length ?? 0;

  return (
    <>
      <TopNav title="Health" subtitle="Infrastructure health monitoring." />
      <div className="p-6 lg:p-8 space-y-6">
        {resources?.some((r) => r.is_demo) && (
          <div className="flex items-center gap-2 text-xs text-amber-300 bg-amber-400/10 border border-amber-400/20 rounded-lg px-3 py-2 w-fit">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            DEMO DATA &mdash; not live Azure Monitor metrics
          </div>
        )}

        <div className="grid grid-cols-3 gap-4">
          <Kpi icon={HeartPulse} label="Healthy" value={resources ? `${healthy}` : "—"} accent="emerald" />
          <Kpi icon={HeartPulse} label="Degraded" value={resources ? `${degraded}` : "—"} accent="amber" />
          <Kpi icon={HeartPulse} label="Unhealthy" value={resources ? `${unhealthy}` : "—"} accent="rose" />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {resources === null ? (
            Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-40 w-full" />)
          ) : (
            resources.map((r) => (
              <div key={r.resource_id} className="card space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium text-white">{r.resource_name}</h3>
                  <StatusDot status={r.status} />
                </div>
                <MetricBar label="CPU" value={r.cpu_pct} />
                <MetricBar label="Memory" value={r.memory_pct} />
                <MetricBar label="Availability" value={r.availability_pct} />
                <div className="flex justify-between text-xs text-gray-500 pt-1">
                  <span>Network: {r.network_mbps} Mbps</span>
                  <span>Checked {new Date(r.last_checked).toLocaleTimeString()}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}
