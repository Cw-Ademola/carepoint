import "dotenv/config";
import { app } from "./app";
import { connectDB } from "./config/db";

const port = Number(process.env.PORT) || 5001;

function checkEnvironment() {
  const required = ["MONGODB_URI", "JWT_SECRET", "CLIENT_URL"];
  const missing = required.filter((name) => !process.env[name]);
  if (missing.length > 0) throw new Error(`Missing from .env: ${missing.join(", ")}`);

  if (process.env.NODE_ENV === "production" && process.env.JWT_SECRET!.length < 32) {
    throw new Error("JWT_SECRET must be at least 32 characters in production.");
  }
}

async function start() {
  checkEnvironment();
  await connectDB();
  app.listen(port, () => {
    console.log(`CarePoint API running on http://localhost:${port}`);
  });
}

start().catch((error) => {
  console.error("Failed to start:", error);
  process.exit(1);
});