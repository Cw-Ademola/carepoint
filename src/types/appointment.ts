import type { AppointmentStatus } from "@/components/ui/StatusBadge";

export type Appointment = {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  reason: string;
  status: AppointmentStatus;
};

export type NewAppointment = Omit<Appointment, "id" | "status">;