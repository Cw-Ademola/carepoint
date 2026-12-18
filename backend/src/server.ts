import "dotenv/config";
import { app } from "./app";
import { connectDB } from "./config/db";

const port = Number(process.env.PORT) || 5001;

async function start() {
    if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is missing from .env");
  await connectDB();
  app.listen(port, () => {
    console.log(`CarePoint API running on http://localhost:${port}`);
  });
}

start().catch((error) => {
  console.error("Failed to start:", error);
  process.exit(1);
});