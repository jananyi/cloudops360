"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Wallet,
  Boxes,
  ShieldCheck,
  ShieldAlert,
  HeartPulse,
  Sparkles,
  FileBarChart,
  Bot,
  Settings,
  Cloud,
} from "lucide-react";
import clsx from "clsx";

const NAV = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "FinOps", href: "/finops", icon: Wallet },
  { label: "Resources", href: "/resources", icon: Boxes },
  { label: "Governance", href: "/governance", icon: ShieldCheck },
  { label: "Security", href: "/security", icon: ShieldAlert },
  { label: "Health", href: "/health", icon: HeartPulse },
  { label: "Recommendations", href: "/recommendations", icon: Sparkles },
  { label: "Reports", href: "/reports", icon: FileBarChart },
  { label: "AI Assistant", href: "/ai", icon: Bot },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex w-64 shrink-0 flex-col justify-between border-r border-border bg-base-900/60 backdrop-blur-sm h-screen sticky top-0">
      <div>
        <div className="flex items-center gap-2 px-5 py-6">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-cyan-400 to-indigo-500 flex items-center justify-center">
            <Cloud size={18} className="text-base-950" strokeWidth={2.5} />
          </div>
          <span className="font-semibold tracking-tight text-[15px]">
            CloudOps<span className="text-cyan-400">360</span>
          </span>
        </div>

        <nav className="px-3 space-y-0.5">
          {NAV.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  "flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-colors",
                  active
                    ? "bg-base-800 text-white"
                    : "text-gray-400 hover:text-gray-100 hover:bg-base-800/60"
                )}
              >
                <Icon size={17} strokeWidth={2} className={active ? "text-cyan-400" : ""} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="p-3 space-y-3">
        <Link
          href="/settings"
          className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-gray-400 hover:text-gray-100 hover:bg-base-800/60"
        >
          <Settings size={17} />
          Settings
        </Link>
        <div className="rounded-xl border border-border bg-base-850 p-3 text-xs">
          <div className="flex items-center gap-2 text-gray-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Azure &middot; East US
          </div>
        </div>
        <div className="flex items-center gap-2 px-1">
          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center text-xs font-semibold text-base-950">
            J
          </div>
          <div className="text-xs">
            <div className="text-gray-200">Janany</div>
            <div className="text-gray-500">FinOps Analyst</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
