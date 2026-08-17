import { LucideIcon, Inbox } from "lucide-react";

export function EmptyState({
  icon: Icon = Inbox,
  title,
  note,
}: {
  icon?: LucideIcon;
  title: string;
  note?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 text-gray-500">
      <Icon size={28} className="mb-3 opacity-60" />
      <p className="text-sm text-gray-400">{title}</p>
      {note && <p className="text-xs text-gray-600 mt-1">{note}</p>}
    </div>
  );
}
