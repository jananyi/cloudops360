import { LucideIcon } from "lucide-react";
import clsx from "clsx";

export function Kpi({
  icon: Icon,
  label,
  value,
  delta,
  deltaGood,
  accent = "cyan",
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  delta?: string;
  deltaGood?: boolean;
  accent?: "cyan" | "amber" | "emerald" | "rose";
}) {
  const accentMap = {
    cyan: "text-cyan-400 bg-cyan-400/10",
    amber: "text-amber-400 bg-amber-400/10",
    emerald: "text-emerald-400 bg-emerald-400/10",
    rose: "text-rose-400 bg-rose-400/10",
  };
  return (
    <div className="card flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-500 uppercase tracking-wide">{label}</span>
        <div className={clsx("h-7 w-7 rounded-lg flex items-center justify-center", accentMap[accent])}>
          <Icon size={14} />
        </div>
      </div>
      <div className="flex items-end justify-between">
        <span className="text-2xl font-semibold tracking-tight tabular-nums">{value}</span>
        {delta && (
          <span className={clsx("text-xs font-medium", deltaGood ? "text-emerald-400" : "text-rose-400")}>
            {delta}
          </span>
        )}
      </div>
    </div>
  );
}
