import { Router } from "express";
import mongoose from "mongoose";
import { requireAuth } from "../middleware/requireAuth";
import { requireRole } from "../middleware/requireRole";
import { Patient } from "../models/Patient";

export const patientsRouter = Router();

// Everything below needs a logged-in user
patientsRouter.use(requireAuth);

// GET /api/patients?search=&gender=&page=1&limit=5
patientsRouter.get("/", async (req, res) => {
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
  const gender = req.query.gender;
  const page = Math.max(1, parseInt(String(req.query.page), 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(String(req.query.limit), 10) || 5));

  const filter: Record<string, unknown> = {};

  if (search) {
    // Escape special characters so a search like "(" can't break the pattern
    const pattern = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ name: pattern }, { phone: pattern }];
  }
  if (gender === "female" || gender === "male") filter.gender = gender;

  const [items, total] = await Promise.all([
    Patient.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Patient.countDocuments(filter),
  ]);

  res.json({ items: items.map((p) => p.toJSON()), total });
});

// GET /api/patients/:id
patientsRouter.get("/:id", async (req, res) => {
  const { id } = req.params;
  const patient = mongoose.isValidObjectId(id) ? await Patient.findById(id) : null;

  if (!patient) {
    res.status(404).json({ message: "Patient not found." });
    return;
  }
  res.json(patient.toJSON());
});

// POST /api/patients (receptionists and admins only)
patientsRouter.post("/", requireRole("receptionist", "admin"), async (req, res) => {
  const { name, phone, gender, dateOfBirth } = req.body ?? {};

  if (typeof name !== "string" || !name.trim()) {
    res.status(400).json({ message: "Enter the patient’s name." });
    return;
  }
  if (typeof phone !== "string" || !/^\d{11}$/.test(phone.trim())) {
    res.status(400).json({ message: "Enter an 11-digit phone number." });
    return;
  }
  if (gender !== "female" && gender !== "male") {
    res.status(400).json({ message: "Choose a gender." });
    return;
  }
  if (typeof dateOfBirth !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth) || dateOfBirth > new Date().toISOString().slice(0, 10)) {
    res.status(400).json({ message: "Enter a valid date of birth." });
    return;
  }

  const patient = await Patient.create({ name, phone, gender, dateOfBirth });
  res.status(201).json(patient.toJSON());
});