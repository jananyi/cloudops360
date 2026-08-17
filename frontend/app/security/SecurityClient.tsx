"use client";

import { useEffect, useState } from "react";
import { ShieldAlert } from "lucide-react";
import { TopNav } from "@/components/TopNav";
import { Kpi } from "@/components/Kpi";
import { SeverityBadge } from "@/components/Badge";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton } from "@/components/Skeleton";
import { api, SecurityFinding, SecuritySummary } from "@/lib/api";

export default function SecurityClient() {
  const [summary, setSummary] = useState<SecuritySummary | null>(null);
  const [findings, setFindings] = useState<SecurityFinding[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api.securitySummary(), api.securityFindings()])
      .then(([s, f]) => {
        setSummary(s);
        setFindings(f);
      })
      .catch((e) => setError(String(e.message || e)));
  }, []);

  if (error) {
    return (
      <>
        <TopNav title="Security" subtitle="Security posture and exposure findings." />
        <div className="p-6 lg:p-8">
          <ErrorState error={error} />
        </div>
      </>
    );
  }

  return (
    <>
      <TopNav title="Security" subtitle="Security posture and exposure findings." />
      <div className="p-6 lg:p-8 space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <Kpi icon={ShieldAlert} label="Security Score" value={summary ? `${summary.score}/100` : "—"} accent="cyan" />
          <Kpi icon={ShieldAlert} label="Critical" value={summary ? `${summary.critical}` : "—"} accent="rose" />
          <Kpi icon={ShieldAlert} label="High" value={summary ? `${summary.high}` : "—"} accent="rose" />
          <Kpi icon={ShieldAlert} label="Medium" value={summary ? `${summary.medium}` : "—"} accent="amber" />
          <Kpi icon={ShieldAlert} label="Low" value={summary ? `${summary.low}` : "—"} accent="emerald" />
        </div>

        <div className="space-y-3">
          {findings === null ? (
            Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 w-full" />)
          ) : findings.length === 0 ? (
            <div className="card">
              <EmptyState icon={ShieldAlert} title="No security findings" note="Your environment looks clean." />
            </div>
          ) : (
            findings.map((f) => (
              <div key={f.id} className="card">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <SeverityBadge severity={f.severity} />
                      <h3 className="text-sm font-medium text-white">{f.title}</h3>
                    </div>
                    <p className="text-sm text-gray-400">{f.description}</p>
                  </div>
                  <button className="text-xs text-cyan-400 border border-cyan-500/30 rounded-lg px-3 py-1.5 whitespace-nowrap hover:bg-cyan-500/10">
                    View remediation
                  </button>
                </div>
                <div className="grid sm:grid-cols-2 gap-3 mt-3 pt-3 border-t border-border/60 text-xs">
                  <div>
                    <span className="text-gray-500">Impact: </span>
                    <span className="text-gray-400">{f.impact}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Recommendation: </span>
                    <span className="text-gray-400">{f.recommendation}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}
