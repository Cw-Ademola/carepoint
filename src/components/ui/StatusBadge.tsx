import { cn } from "@/lib/cn";

const styles = {
  booked: "bg-sky-100 text-sky-900",
  "checked-in": "bg-amber-100 text-amber-900",
  "in-consultation": "bg-violet-100 text-violet-900",
  completed: "bg-emerald-100 text-emerald-900",
  cancelled: "bg-rose-100 text-rose-900",
  "no-show": "bg-slate-200 text-slate-800",
};

export type AppointmentStatus = keyof typeof styles;

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  return (
    <span className={cn("rounded-full px-2.5 py-1 text-xs font-bold capitalize", styles[status])}>
      {status.replaceAll("-", " ")}
    </span>
  );
}