"use client";

import { Fragment } from "react";
import { X } from "lucide-react";
import { ResourceItem } from "@/lib/api";
import { StatusDot } from "@/components/Badge";

export function ResourceDrawer({ resource, onClose }: { resource: ResourceItem; onClose: () => void }) {
  const props = resource.properties || {};
  const tags = resource.tags || {};

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative w-full max-w-md h-full bg-base-900 border-l border-border overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border sticky top-0 bg-base-900">
          <div>
            <h2 className="text-sm font-semibold text-white">{resource.name}</h2>
            <p className="text-xs text-gray-500">{resource.type}</p>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-200">
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-5">
          <section>
            <h3 className="text-xs uppercase tracking-wide text-gray-500 mb-2">Overview</h3>
            <div className="grid grid-cols-2 gap-y-2 text-sm">
              <span className="text-gray-500">Status</span>
              <StatusDot status={resource.status} />
              <span className="text-gray-500">Region</span>
              <span className="text-gray-300">{resource.region}</span>
              <span className="text-gray-500">Environment</span>
              <span className="text-gray-300">{resource.environment}</span>
              <span className="text-gray-500">Resource Group</span>
              <span className="text-gray-300">{resource.resource_group}</span>
              <span className="text-gray-500">Monthly Cost</span>
              <span className="text-gray-300 tabular-nums">
                {resource.monthly_cost > 0 ? `$${resource.monthly_cost.toLocaleString()}` : "—"}
              </span>
            </div>
          </section>

          {Object.keys(props).length > 0 && (
            <section>
              <h3 className="text-xs uppercase tracking-wide text-gray-500 mb-2">Properties</h3>
              <div className="grid grid-cols-2 gap-y-2 text-sm">
                {Object.entries(props).map(([k, v]) => (
                  <Fragment key={k}>
                    <span className="text-gray-500 capitalize">{k.replace(/_/g, " ")}</span>
                    <span className="text-gray-300 break-words">
                      {v === null || v === "" ? "—" : Array.isArray(v) ? v.join(", ") : String(v)}
                    </span>
                  </Fragment>
                ))}
              </div>
            </section>
          )}

          <section>
            <h3 className="text-xs uppercase tracking-wide text-gray-500 mb-2">Tags</h3>
            {Object.keys(tags).length === 0 ? (
              <p className="text-sm text-gray-500">No tags applied.</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {Object.entries(tags).map(([k, v]) => (
                  <span key={k} className="text-xs bg-base-800 border border-border rounded-md px-2 py-1 text-gray-300">
                    {k}: {v}
                  </span>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
