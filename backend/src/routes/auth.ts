import bcrypt from "bcryptjs";
import { Router } from "express";
import jwt from "jsonwebtoken";
import { requireAuth } from "../middleware/requireAuth";
import { User } from "../models/User";

export const authRouter = Router();

const cookieOptions = {
  httpOnly: true, // JavaScript in the browser can't read it
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production", // HTTPS only when live
};

authRouter.post("/login", async (req, res) => {
  const { email, password } = req.body ?? {};

  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    res.status(400).json({ message: "Email and password are required." });
    return;
  }

  // passwordHash is hidden by default, so we ask for it explicitly
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+passwordHash");
     const passwordMatches = user ? await bcrypt.compare(password, user.passwordHash) : false;

  // Same message for "no such email" and "wrong password", so attackers learn nothing
  if (!user || !passwordMatches) {
    res.status(401).json({ message: "Email or password is incorrect." });
    return;
  }

  const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET!, { expiresIn: "7d" });
  res.cookie("token", token, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });
  res.json(user.toJSON());
});

authRouter.get("/me", requireAuth, (_req, res) => {
  res.json(res.locals.user.toJSON());
});

authRouter.post("/logout", (_req, res) => {
  res.clearCookie("token", cookieOptions);
  res.sendStatus(204);
});