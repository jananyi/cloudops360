"use client";

import { useEffect, useState } from "react";
import { DollarSign, TrendingUp, Target, Gauge } from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { TopNav } from "@/components/TopNav";
import { Kpi } from "@/components/Kpi";
import { ErrorState } from "@/components/ErrorState";
import { api, CostBreakdownItem, CostSummary, CostTrendPoint } from "@/lib/api";

export default function FinOpsClient() {
  const [summary, setSummary] = useState<CostSummary | null>(null);
  const [breakdown, setBreakdown] = useState<CostBreakdownItem[]>([]);
  const [trend, setTrend] = useState<CostTrendPoint[]>([]);
  const [days, setDays] = useState(30);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api.costSummary(), api.costBreakdown(), api.costTrend(days)])
      .then(([s, b, t]) => {
        setSummary(s);
        setBreakdown(b);
        setTrend(t);
      })
      .catch((e) => setError(String(e.message || e)));
  }, [days]);

  if (error) {
    return (
      <>
        <TopNav title="FinOps" subtitle="Cost trends, breakdown and forecast." />
        <div className="p-6 lg:p-8">
          <ErrorState error={error} />
        </div>
      </>
    );
  }

  return (
    <>
      <TopNav title="FinOps" subtitle="Cost trends, breakdown and forecast." />
      <div className="p-6 lg:p-8 space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Kpi
            icon={DollarSign}
            label="Current Month"
            value={summary ? `$${summary.current_month.toLocaleString()}` : "—"}
            delta={summary ? `${summary.mom_change_pct >= 0 ? "+" : ""}${summary.mom_change_pct}% MoM` : undefined}
            deltaGood={summary ? summary.mom_change_pct <= 0 : undefined}
            accent="cyan"
          />
          <Kpi icon={TrendingUp} label="Forecast" value={summary ? `$${summary.forecast.toLocaleString()}` : "—"} accent="amber" />
          <Kpi icon={Target} label="Budget" value={summary ? `$${summary.budget.toLocaleString()}` : "—"} accent="emerald" />
          <Kpi
            icon={Gauge}
            label="Budget Utilization"
            value={summary ? `${summary.budget_utilization_pct}%` : "—"}
            accent={summary && summary.budget_utilization_pct > 90 ? "rose" : "cyan"}
          />
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-gray-300">Daily spend</h3>
            <div className="flex gap-1">
              {[7, 30, 90].map((d) => (
                <button
                  key={d}
                  onClick={() => setDays(d)}
                  className={`text-xs px-2.5 py-1 rounded-lg border ${
                    days === d ? "border-cyan-500/30 bg-cyan-500/10 text-cyan-300" : "border-border text-gray-500"
                  }`}
                >
                  {d}d
                </button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={trend}>
              <defs>
                <linearGradient id="finopsSpend" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1d27" vertical={false} />
              <XAxis dataKey="date" tick={{ fill: "#6b7280", fontSize: 11 }} tickLine={false} axisLine={false} minTickGap={30} />
              <YAxis tick={{ fill: "#6b7280", fontSize: 11 }} tickLine={false} axisLine={false} width={40} />
              <Tooltip contentStyle={{ background: "#151b25", border: "1px solid #22252f", borderRadius: 10, fontSize: 12 }} />
              <Area type="monotone" dataKey="amount" stroke="#22d3ee" strokeWidth={2} fill="url(#finopsSpend)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="text-sm font-medium text-gray-300 mb-4">Cost breakdown by service</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={breakdown} layout="vertical" margin={{ left: 20 }}>
              <XAxis type="number" tick={{ fill: "#6b7280", fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis dataKey="service" type="category" tick={{ fill: "#9ca3af", fontSize: 12 }} tickLine={false} axisLine={false} width={90} />
              <Tooltip contentStyle={{ background: "#151b25", border: "1px solid #22252f", borderRadius: 10, fontSize: 12 }} />
              <Bar dataKey="amount" fill="#22d3ee" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="grid sm:grid-cols-5 gap-3 mt-4">
            {breakdown.map((b) => (
              <div key={b.service} className="text-center">
                <div className="text-xs text-gray-500">{b.service}</div>
                <div className="text-sm font-medium text-gray-200 tabular-nums">${b.amount.toLocaleString()}</div>
                <div className="text-[11px] text-gray-600">{b.pct_of_total}%</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
