import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { User } from "../models/User";

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  let user = null;

  try {
    const token = req.cookies?.token;
    if (token) {
      const payload = jwt.verify(token, process.env.JWT_SECRET!);
      if (typeof payload !== "string" && payload.sub) {
        user = await User.findById(payload.sub);
      }
    }
  } catch {
    // A fake or expired token ends up here; treat it as "not logged in"
  }

  if (!user) {
    res.status(401).json({ message: "Not logged in." });
    return;
  }

  res.locals.user = user; // later routes can read the logged-in user from here
  next(); // continue to the route
}