import { Button } from "@/components/ui/Button";
import { StatusBadge, type AppointmentStatus } from "@/components/ui/StatusBadge";
import type { Appointment } from "@/types/appointment";
import type { Role } from "@/types/auth";

const actions: Partial<Record<AppointmentStatus, { to: AppointmentStatus; label: string; roles: Role[] }[]>> = {
  booked: [
    { to: "checked-in", label: "Check in", roles: ["receptionist", "admin"] },
    { to: "no-show", label: "No-show", roles: ["receptionist", "admin"] },
    { to: "cancelled", label: "Cancel", roles: ["receptionist", "admin"] },
  ],
  "checked-in": [{ to: "in-consultation", label: "Start visit", roles: ["doctor"] }],
  "in-consultation": [{ to: "completed", label: "Complete", roles: ["doctor"] }],
};

type Props = {
  appointment: Appointment;
  role: Role;
  onChange: (id: string, status: AppointmentStatus) => void;
};

export function AppointmentCard({ appointment: a, role, onChange }: Props) {
  return (
    <li className="space-y-2 rounded-lg border border-line bg-surface p-3 text-sm">
      <p className="font-bold">{a.time} {a.patientName}</p>
      <p className="text-muted">{a.reason}</p>
      <StatusBadge status={a.status} />
      <div className="flex flex-wrap gap-2">
        {actions[a.status]?.filter((x) => x.roles.includes(role)).map((x) => (
          <Button key={x.to} variant="secondary" onClick={() => onChange(a.id, x.to)}>{x.label}</Button>
        ))}
      </div>
    </li>
  );
}