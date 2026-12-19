import { api } from "@/lib/api";
import type { AppointmentStatus } from "@/components/ui/StatusBadge";
import type { Appointment, NewAppointment } from "@/types/appointment";
import { refreshNotifications } from "./notifications";

export function getDoctors() {
  return api<{ id: string; name: string }[]>("/doctors");
}

export function getAppointments(from: string, to: string) {
  return api<Appointment[]>(`/appointments?${new URLSearchParams({ from, to })}`);
}

export function getTakenTimes(date: string, doctorId: string, patientId: string) {
  return api<string[]>(`/appointments/availability?${new URLSearchParams({ date, doctorId, patientId })}`);
}

export async function createAppointment(data: NewAppointment): Promise<Appointment> {
  const appointment = await api<Appointment>("/appointments", { method: "POST", body: data });
  refreshNotifications();
  return appointment;
}

export async function updateStatus(id: string, status: AppointmentStatus) {
  await api(`/appointments/${id}/status`, { method: "PATCH", body: { status } });
}