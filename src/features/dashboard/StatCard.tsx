import type { LucideIcon } from "lucide-react";

type Props = { label: string; value: number; icon: LucideIcon };

export function StatCard({ label, value, icon: Icon }: Props) {
  return (
    <div className="rounded-xl border border-line bg-surface p-4">
      <div className="flex items-center justify-between gap-3 text-muted">
        <p className="text-sm font-bold">{label}</p>
        <Icon className="size-5" aria-hidden />
      </div>
      <p className="mt-2 text-3xl font-bold">{value}</p>
    </div>
  );
}