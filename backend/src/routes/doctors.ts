import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth";
import { requireRole } from "../middleware/requireRole";
import { User } from "../models/User";

export const doctorsRouter = Router();

doctorsRouter.get("/", requireAuth, requireRole("receptionist", "admin"), async (_req, res) => {
  const doctors = await User.find({ role: "doctor" }).sort({ name: 1 });
  res.json(doctors.map((d) => ({ id: d.id, name: d.name })));
});