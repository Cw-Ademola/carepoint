import { rateLimit } from "express-rate-limit";

const tooMany = { message: "Too many requests. Please wait a few minutes and try again." };

// A generous limit for the whole API
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 600,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: tooMany,
});

// A strict limit for login and password reset
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: tooMany,
});