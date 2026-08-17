import clsx from "clsx";

const SEVERITY_STYLES: Record<string, string> = {
  CRITICAL: "text-rose-300 bg-rose-500/10 border-rose-500/20",
  HIGH: "text-rose-300 bg-rose-500/10 border-rose-500/20",
  MEDIUM: "text-amber-300 bg-amber-500/10 border-amber-500/20",
  LOW: "text-gray-400 bg-gray-500/10 border-gray-500/20",
};

export function SeverityBadge({ severity }: { severity: string }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium border tabular-nums",
        SEVERITY_STYLES[severity] || SEVERITY_STYLES.LOW
      )}
    >
      {severity}
    </span>
  );
}

const RULE_STATUS_STYLES: Record<string, string> = {
  PASS: "text-emerald-300 bg-emerald-500/10 border-emerald-500/20",
  WARNING: "text-amber-300 bg-amber-500/10 border-amber-500/20",
  FAIL: "text-rose-300 bg-rose-500/10 border-rose-500/20",
};

export function RuleStatusBadge({ status }: { status: string }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium border",
        RULE_STATUS_STYLES[status] || RULE_STATUS_STYLES.WARNING
      )}
    >
      {status}
    </span>
  );
}

const RESOURCE_STATUS_DOT: Record<string, string> = {
  Running: "bg-emerald-400",
  Healthy: "bg-emerald-400",
  Degraded: "bg-amber-400",
  Unhealthy: "bg-rose-400",
  Stopped: "bg-gray-500",
  Unattached: "bg-gray-500",
};

export function StatusDot({ status }: { status: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-gray-300">
      <span className={clsx("h-1.5 w-1.5 rounded-full", RESOURCE_STATUS_DOT[status] || "bg-gray-500")} />
      {status}
    </span>
  );
}

export function ConfidenceBadge({ confidence }: { confidence: string }) {
  const styles: Record<string, string> = {
    HIGH: "text-cyan-300 bg-cyan-500/10 border-cyan-500/20",
    MEDIUM: "text-gray-400 bg-gray-500/10 border-gray-500/20",
    LOW: "text-gray-500 bg-gray-500/10 border-gray-500/20",
  };
  return (
    <span className={clsx("inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium border", styles[confidence] || styles.MEDIUM)}>
      {confidence} confidence
    </span>
  );
}
