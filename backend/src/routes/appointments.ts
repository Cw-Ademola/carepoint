import { Router } from "express";
import mongoose from "mongoose";
import { isRealDate, SLOTS } from "../lib/dates";
import { notify } from "../lib/notify";
import { requireAuth } from "../middleware/requireAuth";
import { requireRole } from "../middleware/requireRole";
import { Appointment, statuses, type AppointmentStatus } from "../models/Appointment";
import { Patient } from "../models/Patient";
import { User, type Role } from "../models/User";

export const appointmentsRouter = Router();
appointmentsRouter.use(requireAuth);

const isValidId = (value: unknown): value is string =>
  typeof value === "string" && mongoose.isValidObjectId(value);

const isDuplicateKeyError = (error: unknown) =>
  typeof error === "object" && error !== null && "code" in error && error.code === 11000;

// Who may move an appointment from one status to another
const transitions: Partial<Record<AppointmentStatus, Partial<Record<AppointmentStatus, Role[]>>>> = {
  booked: {
    "checked-in": ["receptionist", "admin"],
    "no-show": ["receptionist", "admin"],
    cancelled: ["receptionist", "admin"],
  },
  "checked-in": { "in-consultation": ["doctor"] },
  "in-consultation": { completed: ["doctor"] },
};

// GET /api/appointments?from=YYYY-MM-DD&to=YYYY-MM-DD
appointmentsRouter.get("/", async (req, res) => {
  const { from, to } = req.query;
  if (typeof from !== "string" || typeof to !== "string" || !isRealDate(from) || !isRealDate(to)) {
    res.status(400).json({ message: "Provide valid from and to dates." });
    return;
  }

  const filter: Record<string, unknown> = { date: { $gte: from, $lte: to } };
  const user = res.locals.user;
  if (user.role === "doctor") filter.doctorId = user._id; // doctors see only their own

  const items = await Appointment.find(filter).sort({ date: 1, time: 1 });
  res.json(items.map((a) => a.toJSON()));
});

// GET /api/appointments/availability?date=&doctorId=&patientId=
appointmentsRouter.get("/availability", requireRole("receptionist", "admin"), async (req, res) => {
  const { date, doctorId, patientId } = req.query;
  if (typeof date !== "string" || !isRealDate(date) || !isValidId(doctorId) || !isValidId(patientId)) {
    res.status(400).json({ message: "Provide a valid date, doctorId and patientId." });
    return;
  }

  const taken = await Appointment.find({
    date,
    holdsSlot: true,
    $or: [
      { doctorId: new mongoose.Types.ObjectId(doctorId) },
      { patientId: new mongoose.Types.ObjectId(patientId) },
    ],
  }).distinct("time");

  res.json(taken);
});

// POST /api/appointments
appointmentsRouter.post("/", requireRole("receptionist", "admin"), async (req, res) => {
  const { patientId, doctorId, date, time, reason } = req.body ?? {};

  const patient = isValidId(patientId) ? await Patient.findById(patientId) : null;
  if (!patient) {
    res.status(400).json({ message: "Choose a valid patient." });
    return;
  }
  const doctor = isValidId(doctorId) ? await User.findOne({ _id: doctorId, role: "doctor" }) : null;
  if (!doctor) {
    res.status(400).json({ message: "Choose a valid doctor." });
    return;
  }
  if (typeof date !== "string" || !isRealDate(date)) {
    res.status(400).json({ message: "Choose a valid date." });
    return;
  }
  if (typeof time !== "string" || !SLOTS.includes(time)) {
    res.status(400).json({ message: "Choose a time between 09:00 and 16:30." });
    return;
  }
  if (new Date(`${date}T${time}:00`) < new Date()) {
    res.status(400).json({ message: "Choose a time in the future." });
    return;
  }
  if (typeof reason !== "string" || !reason.trim()) {
    res.status(400).json({ message: "Enter a reason for the visit." });
    return;
  }

  try {
    const appointment = await Appointment.create({
      patientId: patient._id,
      patientName: patient.name,
      doctorId: doctor._id,
      date,
      time,
      reason: reason.trim(),
    });

    // Tell the front desk, admins and the booked doctor
    await notify(`New appointment: ${patient.name} on ${date} at ${time}.`, {
      roles: ["receptionist", "admin"],
      userIds: [doctor._id],
    });

    res.status(201).json(appointment.toJSON());
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      res.status(409).json({ message: "That time was just taken. Choose another." });
      return;
    }
    throw error;
  }
});

// PATCH /api/appointments/:id/status
appointmentsRouter.patch("/:id/status", async (req, res) => {
  const { id } = req.params;
  const { status } = req.body ?? {};
  const user = res.locals.user;

  const appointment = mongoose.isValidObjectId(id) ? await Appointment.findById(id) : null;
  if (!appointment) {
    res.status(404).json({ message: "Appointment not found." });
    return;
  }
  if (typeof status !== "string" || !statuses.includes(status as AppointmentStatus)) {
    res.status(400).json({ message: "Choose a valid status." });
    return;
  }
  if (user.role === "doctor" && !appointment.doctorId.equals(user._id)) {
    res.status(403).json({ message: "This isn’t your appointment." });
    return;
  }

  const next = status as AppointmentStatus;
  const allowedRoles = transitions[appointment.status]?.[next];
  if (!allowedRoles) {
    res.status(409).json({ message: `Can’t change from ${appointment.status} to ${next}.` });
    return;
  }
  if (!allowedRoles.includes(user.role)) {
    res.status(403).json({ message: "You don’t have permission to do that." });
    return;
  }

  appointment.status = next;
  appointment.holdsSlot = next !== "cancelled";
  await appointment.save();
  res.json(appointment.toJSON());
});