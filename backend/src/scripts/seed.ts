import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "../config/db";
import { Patient } from "../models/Patient";
import { User } from "../models/User";

const demoUsers = [
  { name: "Ada Demo", email: "reception@carepoint.test", role: "receptionist" },
  { name: "Dr. Tunde Demo", email: "doctor@carepoint.test", role: "doctor" },
  { name: "Zainab Demo", email: "admin@carepoint.test", role: "admin" },
];

const firstNames = ["Amaka", "Bayo", "Chidi", "Dami", "Efe", "Funmi", "Gozie", "Halima", "Ife", "Jide", "Kemi", "Lanre"];

const demoPatients = firstNames.map((name, i) => ({
  name: `${name} Testpatient`,
  phone: `0800000${String(i).padStart(4, "0")}`,
  gender: i % 2 === 0 ? "female" : "male",
  dateOfBirth: `${1970 + i * 3}-0${(i % 9) + 1}-15`,
}));

async function seed() {
  await connectDB();

  // Development only: wipes existing data first
  await User.deleteMany({});
  await Patient.deleteMany({});

  const passwordHash = await bcrypt.hash("password123", 10);
  await User.insertMany(demoUsers.map((user) => ({ ...user, passwordHash })));
  await Patient.insertMany(demoPatients);

  console.log("Demo users and patients created");
  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error("Seeding failed:", error);
  process.exit(1);
});