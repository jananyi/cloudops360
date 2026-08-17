"use client";

import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { TopNav } from "@/components/TopNav";
import { RuleStatusBadge, SeverityBadge } from "@/components/Badge";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton } from "@/components/Skeleton";
import { api, GovernanceFinding, GovernanceScore } from "@/lib/api";

function ScoreRing({ score, label }: { score: number; label: string }) {
  const color = score >= 85 ? "#34d399" : score >= 60 ? "#f5a623" : "#fb7185";
  const circumference = 2 * Math.PI * 30;
  const offset = circumference * (1 - score / 100);
  return (
    <div className="flex flex-col items-center gap-2">
      <svg width="76" height="76" viewBox="0 0 76 76">
        <circle cx="38" cy="38" r="30" fill="none" stroke="#22252f" strokeWidth="7" />
        <circle
          cx="38"
          cy="38"
          r="30"
          fill="none"
          stroke={color}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform="rotate(-90 38 38)"
        />
        <text x="38" y="43" textAnchor="middle" fontSize="18" fontWeight="600" fill="#e5e7eb">
          {score}
        </text>
      </svg>
      <span className="text-xs text-gray-500">{label}</span>
    </div>
  );
}

export default function GovernanceClient() {
  const [score, setScore] = useState<GovernanceScore | null>(null);
  const [findings, setFindings] = useState<GovernanceFinding[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api.governanceScore(), api.governanceFindings()])
      .then(([s, f]) => {
        setScore(s);
        setFindings(f);
      })
      .catch((e) => setError(String(e.message || e)));
  }, []);

  if (error) {
    return (
      <>
        <TopNav title="Governance" subtitle="Policy compliance across your cloud environment." />
        <div className="p-6 lg:p-8">
          <ErrorState error={error} />
        </div>
      </>
    );
  }

  return (
    <>
      <TopNav title="Governance" subtitle="Policy compliance across your cloud environment." />
      <div className="p-6 lg:p-8 space-y-6">
        <div className="card">
          {!score ? (
            <div className="flex gap-8">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-20 w-20 rounded-full" />
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-10">
              <div className="flex flex-col items-center gap-1 pr-8 border-r border-border">
                <span className="text-3xl font-semibold tracking-tight">{score.overall}</span>
                <span className="text-xs text-gray-500">Governance Score</span>
              </div>
              <ScoreRing score={score.security} label="Security" />
              <ScoreRing score={score.cost} label="Cost" />
              <ScoreRing score={score.reliability} label="Reliability" />
              <ScoreRing score={score.compliance} label="Compliance" />
            </div>
          )}
        </div>

        <div className="card p-0 overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <h3 className="text-sm font-medium text-gray-300">Governance rules</h3>
          </div>
          {findings === null ? (
            <div className="p-5 space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : findings.length === 0 ? (
            <div className="p-8">
              <p className="text-sm text-gray-500 flex items-center gap-2">
                <ShieldCheck size={14} /> No governance rules evaluated yet.
              </p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-500 uppercase tracking-wide border-b border-border">
                  <th className="px-5 py-3 font-medium">Rule</th>
                  <th className="px-5 py-3 font-medium">Category</th>
                  <th className="px-5 py-3 font-medium">Severity</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Recommendation</th>
                </tr>
              </thead>
              <tbody>
                {findings.map((f) => (
                  <tr key={f.id} className="border-b border-border/60 last:border-0">
                    <td className="px-5 py-3 text-gray-200 font-medium">{f.rule_name}</td>
                    <td className="px-5 py-3 text-gray-400">{f.category}</td>
                    <td className="px-5 py-3">
                      <SeverityBadge severity={f.severity} />
                    </td>
                    <td className="px-5 py-3">
                      <RuleStatusBadge status={f.status} />
                    </td>
                    <td className="px-5 py-3 text-gray-500 max-w-sm">{f.recommendation}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}
