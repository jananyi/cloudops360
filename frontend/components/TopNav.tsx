"use client";

import { Bell, Search } from "lucide-react";

export function TopNav({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <header className="flex items-center justify-between px-6 lg:px-8 py-5 border-b border-border">
      <div>
        <h1 className="text-lg font-semibold tracking-tight text-white">{title}</h1>
        {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">
        <div className="hidden md:flex items-center gap-2 bg-base-850 border border-border rounded-xl px-3 py-1.5 text-sm text-gray-500 w-64">
          <Search size={15} />
          <span>Search resources, alerts&hellip;</span>
        </div>
        <button className="relative h-9 w-9 rounded-xl bg-base-850 border border-border flex items-center justify-center text-gray-400 hover:text-gray-200">
          <Bell size={16} />
          <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-rose-400" />
        </button>
      </div>
    </header>
  );
}
