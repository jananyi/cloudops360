"use client";

import { useEffect, useState } from "react";
import { DollarSign, TrendingUp, Boxes, HeartPulse, PiggyBank, AlertTriangle } from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { TopNav } from "@/components/TopNav";
import { Kpi } from "@/components/Kpi";
import { api, DashboardSummary, CostBreakdownItem, CostTrendPoint } from "@/lib/api";

const COLORS = ["#22d3ee", "#f5a623", "#818cf8", "#34d399", "#fb7185"];

export default function DashboardClient() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [breakdown, setBreakdown] = useState<CostBreakdownItem[]>([]);
  const [trend, setTrend] = useState<CostTrendPoint[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api.dashboardSummary(), api.costBreakdown(), api.costTrend(30)])
      .then(([s, b, t]) => {
        setSummary(s);
        setBreakdown(b);
        setTrend(t);
      })
      .catch((e) => setError(String(e.message || e)));
  }, []);

  if (error) {
    return (
      <div className="p-8">
        <div className="card border-rose-500/30 bg-rose-500/5">
          <p className="text-sm text-rose-300">
            Couldn&apos;t reach the CloudOps360 API at <code>{process.env.NEXT_PUBLIC_API_URL}</code>. {error}
          </p>
          <p className="text-xs text-gray-500 mt-2">
            Make sure the backend is running (<code>docker compose up</code> or <code>uvicorn app.main:app</code>).
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <TopNav title="Good morning, Janany" subtitle="Here's what's happening across your cloud environment." />
      <div className="p-6 lg:p-8 space-y-6">
        {summary?.is_demo && (
          <div className="flex items-center gap-2 text-xs text-amber-300 bg-amber-400/10 border border-amber-400/20 rounded-lg px-3 py-2 w-fit">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            DEMO DATA &mdash; not connected to a live Azure subscription
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <Kpi icon={DollarSign} label="Monthly Spend" value={summary ? `$${summary.monthly_spend.toLocaleString()}` : "—"} accent="cyan" />
          <Kpi icon={TrendingUp} label="Forecast" value={summary ? `$${summary.forecast.toLocaleString()}` : "—"} accent="amber" />
          <Kpi icon={Boxes} label="Resources" value={summary ? `${summary.resource_count}` : "—"} accent="emerald" />
          <Kpi icon={HeartPulse} label="Health Score" value={summary ? `${summary.health_score}%` : "—"} accent="emerald" />
          <Kpi icon={PiggyBank} label="Savings Opportunity" value={summary ? `$${summary.savings_opportunity.toLocaleString()}/mo` : "—"} accent="amber" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="card lg:col-span-2">
            <h3 className="text-sm font-medium text-gray-300 mb-4">Cloud spend over time</h3>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={trend}>
                <defs>
                  <linearGradient id="spend" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fill: "#6b7280", fontSize: 11 }} tickLine={false} axisLine={false} minTickGap={30} />
                <YAxis tick={{ fill: "#6b7280", fontSize: 11 }} tickLine={false} axisLine={false} width={40} />
                <Tooltip contentStyle={{ background: "#151b25", border: "1px solid #22252f", borderRadius: 10, fontSize: 12 }} />
                <Area type="monotone" dataKey="amount" stroke="#22d3ee" strokeWidth={2} fill="url(#spend)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h3 className="text-sm font-medium text-gray-300 mb-4">Cost by service</h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={breakdown} dataKey="amount" nameKey="service" innerRadius={55} outerRadius={80} paddingAngle={3}>
                  {breakdown.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: "#151b25", border: "1px solid #22252f", borderRadius: 10, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-1.5 mt-2">
              {breakdown.map((b, i) => (
                <div key={b.service} className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-gray-400">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                    {b.service}
                  </span>
                  <span className="text-gray-300 tabular-nums">${b.amount.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="card">
            <h3 className="text-sm font-medium text-gray-300 mb-3 flex items-center gap-2">
              <AlertTriangle size={14} className="text-amber-400" />
              Needs attention
            </h3>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center justify-between border-b border-border/60 pb-2">
                <span className="text-gray-300">Database cost anomaly</span>
                <span className="text-rose-400 text-xs">High</span>
              </li>
              <li className="flex items-center justify-between border-b border-border/60 pb-2">
                <span className="text-gray-300">Unused public IP (pip-unused-legacy)</span>
                <span className="text-amber-400 text-xs">Medium</span>
              </li>
              <li className="flex items-center justify-between border-b border-border/60 pb-2">
                <span className="text-gray-300">Idle VM (vm-backend)</span>
                <span className="text-amber-400 text-xs">Medium</span>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-gray-300">Unattached disk</span>
                <span className="text-gray-500 text-xs">Low</span>
              </li>
            </ul>
          </div>

          <div className="card">
            <h3 className="text-sm font-medium text-gray-300 mb-3">Quick insights</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>&bull; Compute spending is trending up this billing cycle.</li>
              <li>&bull; 2 resources are missing required tags.</li>
              <li>
                &bull; Potential monthly savings: {summary ? `$${summary.savings_opportunity.toLocaleString()}` : "—"}.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
