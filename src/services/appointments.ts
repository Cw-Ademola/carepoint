import type { AppointmentStatus } from "@/components/ui/StatusBadge";
import { doctors, mockAppointments } from "@/mocks/appointments";
import type { Appointment, NewAppointment } from "@/types/appointment";
import { addNotification } from "./notifications";

let appointments = [...mockAppointments];
const wait = () => new Promise((resolve) => setTimeout(resolve, 300));

export async function getDoctors() {
  return doctors;
}

export async function getAppointments(from: string, to: string) {
  await wait();
  return appointments
    .filter((a) => a.date >= from && a.date <= to)
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
}

// A time is taken if the doctor OR the patient already has a visit then
export async function getTakenTimes(date: string, doctorId: string, patientId: string) {
  await wait();
  return appointments
    .filter((a) => a.date === date && a.status !== "cancelled")
    .filter((a) => a.doctorId === doctorId || a.patientId === patientId)
    .map((a) => a.time);
}

export async function createAppointment(data: NewAppointment): Promise<Appointment> {
  const taken = await getTakenTimes(data.date, data.doctorId, data.patientId);
  if (taken.includes(data.time)) throw new Error("That time was just taken. Choose another.");
  const appointment: Appointment = { ...data, id: crypto.randomUUID(), status: "booked" };
  appointments = [...appointments, appointment];
    addNotification({
    message: `New appointment: ${data.patientName} on ${data.date} at ${data.time}.`,
    roles: ["receptionist", "doctor", "admin"],
  });
  return appointment;
}

export async function updateStatus(id: string, status: AppointmentStatus) {
  await wait();
  appointments = appointments.map((a) => (a.id === id ? { ...a, status } : a));
}