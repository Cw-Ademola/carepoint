import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type NextFunction, type Request, type Response } from "express";
import helmet from "helmet";
import { apiLimiter, authLimiter } from "./middleware/rateLimits";
import { appointmentsRouter } from "./routes/appointments";
import { authRouter } from "./routes/auth";
import { doctorsRouter } from "./routes/doctors";
import { invoicesRouter } from "./routes/invoices";
import { notificationsRouter } from "./routes/notifications";
import { patientsRouter } from "./routes/patients";

export const app = express();

// Hosting puts proxies in front of the app. The number of hops is configurable.
if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", Number(process.env.TRUST_PROXY_HOPS) || 1);
}

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: "100kb" })); // refuse huge request bodies
app.use(cookieParser());
app.use("/api", apiLimiter);

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use(["/api/auth/login", "/api/auth/forgot-password", "/api/auth/reset-password"], authLimiter);

app.use("/api/auth", authRouter);
app.use("/api/patients", patientsRouter);
app.use("/api/appointments", appointmentsRouter);
app.use("/api/doctors", doctorsRouter);
app.use("/api/invoices", invoicesRouter);
app.use("/api/notifications", notificationsRouter);

// Anything that didn't match a route above
app.use((_req, res) => {
  res.status(404).json({ message: "Route not found." });
});

// Catches every error, so users never see stack traces or internal details.
// Express recognises an error handler by its four parameters.
app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  const type = typeof error === "object" && error !== null && "type" in error ? error.type : undefined;

  if (type === "entity.parse.failed") {
    res.status(400).json({ message: "Invalid JSON." });
    return;
  }
  if (type === "entity.too.large") {
    res.status(413).json({ message: "Request is too large." });
    return;
  }

  console.error("Unhandled error:", error); // full details stay in your logs
  res.status(500).json({ message: "Something went wrong on our side. Try again." });
});