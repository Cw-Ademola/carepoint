import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "../config/db";
import { toDateString, todayString } from "../lib/dates";
import { Appointment } from "../models/Appointment";
import { Invoice } from "../models/Invoice";
import { Notification } from "../models/Notification";
import { Patient } from "../models/Patient";
import { User, type Role } from "../models/User";

const demoUsers: { name: string; email: string; role: Role }[] = [
  { name: "Ada Okafor", email: "reception@carepoint.test", role: "receptionist" },
  { name: "Dr. Tunde Bello", email: "doctor@carepoint.test", role: "doctor" },
  { name: "Dr. Ngozi Eze", email: "doctor2@carepoint.test", role: "doctor" },
  { name: "Zainab Musa", email: "admin@carepoint.test", role: "admin" },
];

const firstNames = ["Amaka", "Bayo", "Chidi", "Dami", "Efe", "Funmi", "Gozie", "Halima", "Ife", "Jide", "Kemi", "Lanre"];

const demoPatients = firstNames.map((name, i) => ({
  name: `${name} Testpatient`,
  phone: `0800000${String(i).padStart(4, "0")}`,
  gender: (i % 2 === 0 ? "female" : "male") as "female" | "male",
  dateOfBirth: `${1970 + i * 3}-0${(i % 9) + 1}-15`,
}));

async function seed() {
  await connectDB();

  // Development only: wipes existing data first
  await Promise.all([
    User.deleteMany({}),
    Patient.deleteMany({}),
    Appointment.deleteMany({}),
    Invoice.deleteMany({}),
    Notification.deleteMany({}),
  ]);

  const passwordHash = await bcrypt.hash("password123", 10);
  const users = await User.insertMany(demoUsers.map((user) => ({ ...user, passwordHash })));
  const patients = await Patient.insertMany(demoPatients);
  const userId = (email: string) => users.find((u) => u.email === email)!._id;

  await Appointment.insertMany([
    {
      patientId: patients[0]._id,
      patientName: patients[0].name,
      doctorId: userId("doctor@carepoint.test"),
      date: todayString(),
      time: "09:00",
      reason: "Check-up",
      status: "booked",
    },
    {
      patientId: patients[1]._id,
      patientName: patients[1].name,
      doctorId: userId("doctor2@carepoint.test"),
      date: todayString(),
      time: "10:30",
      reason: "Follow-up",
      status: "checked-in",
    },
  ]);

  const daysAgo = (n: number) => toDateString(new Date(Date.now() - n * 24 * 60 * 60 * 1000));

  // [patient index, description, amount, days since issued, paid?]
  const invoiceData: [number, string, number, number, boolean][] = [
    [0, "Consultation", 15000, 2, false],
    [1, "Lab tests", 32500, 6, true],
    [2, "Follow-up", 10000, 26, false], // issued long ago, so overdue
    [3, "Consultation", 15000, 1, false],
    [4, "X-ray", 28000, 21, false], // overdue
  ];

  await Invoice.insertMany(
    invoiceData.map(([index, description, amount, ago, isPaid], i) => ({
      number: `INV-${String(i + 1).padStart(3, "0")}`,
      patientId: patients[index]._id,
      patientName: patients[index].name,
      description,
      amount,
      issuedDate: daysAgo(ago),
      dueDate: daysAgo(ago - 14), // due 14 days after issue
      paidAt: isPaid ? new Date() : null,
    })),
  );

  await Notification.insertMany(
    users.map((user) => ({
      userId: user._id,
      message: "Welcome to CarePoint. This is a demo notification.",
    })),
  );

  console.log("Demo users, patients, appointments, invoices and notifications created");
  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error("Seeding failed:", error);
  process.exit(1);
});