import { toDateString } from "@/lib/dates";
import type { Appointment } from "@/types/appointment";

export const doctors = [
  { id: "2", name: "Dr. Tunde Demo" }, // same id as the doctor login
  { id: "4", name: "Dr. Ngozi Demo" },
];

const today = toDateString(new Date());

export const mockAppointments: Appointment[] = [
  { id: "a1", patientId: "1", patientName: "Amaka Testpatient", doctorId: "2", date: today, time: "09:00", reason: "Check-up", status: "booked" },
  { id: "a2", patientId: "2", patientName: "Bayo Testpatient", doctorId: "4", date: today, time: "10:30", reason: "Follow-up", status: "checked-in" },
];