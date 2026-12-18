import { Schema, model, type Types } from "mongoose";

export const statuses = ["booked", "checked-in", "in-consultation", "completed", "cancelled", "no-show"] as const;
export type AppointmentStatus = (typeof statuses)[number];

interface IAppointment {
  patientId: Types.ObjectId;
  patientName: string; // a snapshot, so lists don't need a second lookup
  doctorId: Types.ObjectId;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  reason: string;
  status: AppointmentStatus;
  holdsSlot: boolean; // false once cancelled, which frees the time
}

const appointmentSchema = new Schema<IAppointment>(
  {
    patientId: { type: Schema.Types.ObjectId, ref: "Patient", required: true },
    patientName: { type: String, required: true },
    doctorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    reason: { type: String, required: true, trim: true },
    status: { type: String, enum: statuses, default: "booked" },
    holdsSlot: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        const { _id, __v, holdsSlot, patientId, doctorId, ...rest } = ret;
        return { id: String(_id), patientId: String(patientId), doctorId: String(doctorId), ...rest };
      },
    },
  },
);

// The double-booking guard: MongoDB refuses a second active booking for the
// same doctor (or the same patient) at the same date and time.
const active = { holdsSlot: true };
appointmentSchema.index({ doctorId: 1, date: 1, time: 1 }, { unique: true, partialFilterExpression: active });
appointmentSchema.index({ patientId: 1, date: 1, time: 1 }, { unique: true, partialFilterExpression: active });

export const Appointment = model<IAppointment>("Appointment", appointmentSchema);