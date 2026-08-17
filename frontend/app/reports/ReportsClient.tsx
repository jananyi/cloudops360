"use client";

import { useEffect, useState } from "react";
import { FileBarChart, Download, Eye } from "lucide-react";
import { TopNav } from "@/components/TopNav";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton } from "@/components/Skeleton";
import { api, Report } from "@/lib/api";

const TYPE_LABELS: Record<string, string> = {
  cost: "Cost",
  governance: "Governance",
  security: "Security",
  optimization: "Optimization",
  executive: "Executive",
};

function downloadJson(report: Report) {
  const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${report.name.toLowerCase().replace(/\s+/g, "-")}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ReportsClient() {
  const [reports, setReports] = useState<Report[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.reports().then(setReports).catch((e) => setError(String(e.message || e)));
  }, []);

  if (error) {
    return (
      <>
        <TopNav title="Reports" subtitle="Generate and download cloud operations reports." />
        <div className="p-6 lg:p-8">
          <ErrorState error={error} />
        </div>
      </>
    );
  }

  return (
    <>
      <TopNav title="Reports" subtitle="Generate and download cloud operations reports." />
      <div className="p-6 lg:p-8">
        <div className="card p-0 overflow-hidden">
          {reports === null ? (
            <div className="p-5 space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-500 uppercase tracking-wide border-b border-border">
                  <th className="px-5 py-3 font-medium">Report</th>
                  <th className="px-5 py-3 font-medium">Type</th>
                  <th className="px-5 py-3 font-medium">Period</th>
                  <th className="px-5 py-3 font-medium">Generated</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((r) => (
                  <tr key={r.id} className="border-b border-border/60 last:border-0">
                    <td className="px-5 py-3 text-gray-200 font-medium flex items-center gap-2">
                      <FileBarChart size={14} className="text-cyan-400" />
                      {r.name}
                    </td>
                    <td className="px-5 py-3 text-gray-400">{TYPE_LABELS[r.report_type] || r.report_type}</td>
                    <td className="px-5 py-3 text-gray-400">{r.period}</td>
                    <td className="px-5 py-3 text-gray-500 text-xs">
                      {new Date(r.generated_at).toLocaleString()}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          className="text-xs text-gray-400 hover:text-gray-200 flex items-center gap-1 border border-border rounded-lg px-2.5 py-1.5"
                          onClick={() => window.alert(JSON.stringify(r, null, 2))}
                        >
                          <Eye size={13} /> View
                        </button>
                        <button
                          className="text-xs text-cyan-300 hover:text-cyan-200 flex items-center gap-1 border border-cyan-500/30 rounded-lg px-2.5 py-1.5"
                          onClick={() => downloadJson(r)}
                        >
                          <Download size={13} /> JSON
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <p className="text-xs text-gray-600 mt-3">
          CSV and PDF export are on the roadmap — JSON export uses the full report payload the API already returns.
        </p>
      </div>
    </>
  );
}
