import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { authRouter } from "./routes/auth";
import { patientsRouter } from "./routes/patients";
import { appointmentsRouter } from "./routes/appointments";
import { doctorsRouter } from "./routes/doctors";
import { invoicesRouter } from "./routes/invoices";
import { notificationsRouter } from "./routes/notifications";

export const app = express();

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(cookieParser()); // lets us read req.cookies

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRouter);
app.use("/api/patients", patientsRouter);
app.use("/api/appointments", appointmentsRouter);
app.use("/api/doctors", doctorsRouter);
app.use("/api/invoices", invoicesRouter);
app.use("/api/notifications", notificationsRouter);