import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "../config/db";
import { User } from "../models/User";

const demoUsers = [
  { name: "Ada Demo", email: "reception@carepoint.test", role: "receptionist" },
  { name: "Dr. Tunde Demo", email: "doctor@carepoint.test", role: "doctor" },
  { name: "Zainab Demo", email: "admin@carepoint.test", role: "admin" },
];

async function seed() {
  await connectDB();
  await User.deleteMany({}); // development only: wipes all users first
  const passwordHash = await bcrypt.hash("password123", 10);
  await User.insertMany(demoUsers.map((user) => ({ ...user, passwordHash })));
  console.log("Demo users created");
  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error("Seeding failed:", error);
  process.exit(1);
});