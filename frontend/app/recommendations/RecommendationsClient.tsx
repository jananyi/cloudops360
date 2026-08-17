"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { TopNav } from "@/components/TopNav";
import { SeverityBadge, ConfidenceBadge } from "@/components/Badge";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton } from "@/components/Skeleton";
import { api, Recommendation } from "@/lib/api";
import clsx from "clsx";

const CATEGORIES = ["All", "Cost", "Security", "Performance", "Reliability", "Governance"];

export default function RecommendationsClient() {
  const [recs, setRecs] = useState<Recommendation[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState("All");

  useEffect(() => {
    api.recommendations().then(setRecs).catch((e) => setError(String(e.message || e)));
  }, []);

  if (error) {
    return (
      <>
        <TopNav title="Recommendations" subtitle="Optimization center across cost, security and reliability." />
        <div className="p-6 lg:p-8">
          <ErrorState error={error} />
        </div>
      </>
    );
  }

  const filtered = (recs || []).filter((r) => category === "All" || r.category === category);
  const totalSavings = (recs || []).reduce((sum, r) => sum + r.estimated_savings, 0);

  return (
    <>
      <TopNav title="Recommendations" subtitle="Optimization center across cost, security and reliability." />
      <div className="p-6 lg:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={clsx(
                  "text-xs px-3 py-1.5 rounded-lg border transition-colors",
                  category === c
                    ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-300"
                    : "border-border text-gray-400 hover:text-gray-200"
                )}
              >
                {c}
              </button>
            ))}
          </div>
          {recs && (
            <span className="text-xs text-gray-500">
              Total potential savings: <span className="text-emerald-400 font-medium">${totalSavings.toLocaleString()}/mo</span>
            </span>
          )}
        </div>

        <div className="space-y-3">
          {recs === null ? (
            Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 w-full" />)
          ) : filtered.length === 0 ? (
            <div className="card">
              <EmptyState icon={Sparkles} title="No recommendations in this category" />
            </div>
          ) : (
            filtered.map((r) => (
              <div key={r.id} className="card">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <SeverityBadge severity={r.severity} />
                      <span className="text-[11px] text-gray-500 bg-base-800 px-2 py-0.5 rounded-md border border-border">
                        {r.category}
                      </span>
                      <ConfidenceBadge confidence={r.confidence} />
                    </div>
                    <h3 className="text-sm font-medium text-white">{r.title}</h3>
                  </div>
                  {r.estimated_savings > 0 && (
                    <span className="text-sm font-semibold text-emerald-400 whitespace-nowrap tabular-nums">
                      ${r.estimated_savings.toLocaleString()}/mo
                    </span>
                  )}
                </div>
                <div className="grid sm:grid-cols-2 gap-3 mt-3 pt-3 border-t border-border/60 text-xs">
                  <div>
                    <span className="text-gray-500">Current: </span>
                    <span className="text-gray-400">{r.current_state}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Recommendation: </span>
                    <span className="text-gray-400">{r.recommended_action}</span>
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
