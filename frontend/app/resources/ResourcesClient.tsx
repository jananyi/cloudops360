"use client";

import { useEffect, useMemo, useState } from "react";
import { Search as SearchIcon, Boxes } from "lucide-react";
import { TopNav } from "@/components/TopNav";
import { StatusDot } from "@/components/Badge";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton } from "@/components/Skeleton";
import { ResourceDrawer } from "@/components/ResourceDrawer";
import { api, ResourceItem } from "@/lib/api";

export default function ResourcesClient() {
  const [resources, setResources] = useState<ResourceItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selected, setSelected] = useState<ResourceItem | null>(null);

  useEffect(() => {
    api.resources().then(setResources).catch((e) => setError(String(e.message || e)));
  }, []);

  const types = useMemo(
    () => ["All", ...Array.from(new Set((resources || []).map((r) => r.type))).sort()],
    [resources]
  );
  const statuses = useMemo(
    () => ["All", ...Array.from(new Set((resources || []).map((r) => r.status))).sort()],
    [resources]
  );

  const filtered = (resources || []).filter((r) => {
    if (typeFilter !== "All" && r.type !== typeFilter) return false;
    if (statusFilter !== "All" && r.status !== statusFilter) return false;
    if (search && !r.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  if (error) {
    return (
      <>
        <TopNav title="Resources" subtitle="Full inventory of your cloud resources." />
        <div className="p-6 lg:p-8">
          <ErrorState error={error} />
        </div>
      </>
    );
  }

  return (
    <>
      <TopNav title="Resources" subtitle="Full inventory of your cloud resources." />
      <div className="p-6 lg:p-8 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-base-850 border border-border rounded-xl px-3 py-2 text-sm w-64">
            <SearchIcon size={14} className="text-gray-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search resources…"
              className="bg-transparent outline-none w-full placeholder:text-gray-600"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="bg-base-850 border border-border rounded-xl px-3 py-2 text-sm text-gray-300"
          >
            {types.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-base-850 border border-border rounded-xl px-3 py-2 text-sm text-gray-300"
          >
            {statuses.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <span className="text-xs text-gray-500 ml-auto">
            {resources ? `${filtered.length} of ${resources.length} resources` : ""}
          </span>
        </div>

        <div className="card p-0 overflow-hidden">
          {resources === null ? (
            <div className="p-5 space-y-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState icon={Boxes} title="No resources match your filters" note="Try clearing search or filters." />
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-500 uppercase tracking-wide border-b border-border">
                  <th className="px-5 py-3 font-medium">Name</th>
                  <th className="px-5 py-3 font-medium">Type</th>
                  <th className="px-5 py-3 font-medium">Region</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Environment</th>
                  <th className="px-5 py-3 font-medium text-right">Cost</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr
                    key={r.id}
                    onClick={() => setSelected(r)}
                    className="border-b border-border/60 last:border-0 hover:bg-base-800/50 cursor-pointer transition-colors"
                  >
                    <td className="px-5 py-3 text-gray-200 font-medium">{r.name}</td>
                    <td className="px-5 py-3 text-gray-400">{r.type}</td>
                    <td className="px-5 py-3 text-gray-400">{r.region}</td>
                    <td className="px-5 py-3">
                      <StatusDot status={r.status} />
                    </td>
                    <td className="px-5 py-3 text-gray-400">{r.environment}</td>
                    <td className="px-5 py-3 text-right tabular-nums text-gray-300">
                      {r.monthly_cost > 0 ? `$${r.monthly_cost.toLocaleString()}` : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {selected && <ResourceDrawer resource={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
