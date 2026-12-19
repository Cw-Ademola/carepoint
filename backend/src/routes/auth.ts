import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { Router } from "express";
import jwt from "jsonwebtoken";
import { sendEmail } from "../lib/email";
import { requireAuth } from "../middleware/requireAuth";
import { User } from "../models/User";

export const authRouter = Router();

const cookieOptions = {
  httpOnly: true, // JavaScript in the browser can't read it
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production", // HTTPS only when live
};

const RESET_MINUTES = 30;
const hashToken = (token: string) => crypto.createHash("sha256").update(token).digest("hex");

authRouter.post("/login", async (req, res) => {
  const { email, password } = req.body ?? {};

  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    res.status(400).json({ message: "Email and password are required." });
    return;
  }

  // passwordHash is hidden by default, so we ask for it explicitly
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+passwordHash");
  const passwordMatches = user ? await bcrypt.compare(password, user.passwordHash) : false;

  // Same message for "no such email" and "wrong password"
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

// POST /api/auth/forgot-password
authRouter.post("/forgot-password", async (req, res) => {
  const { email } = req.body ?? {};

  if (typeof email !== "string" || !email.trim()) {
    res.status(400).json({ message: "Enter your email." });
    return;
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() });

  if (user) {
    const token = crypto.randomBytes(32).toString("hex");
    await User.updateOne(
      { _id: user._id },
      {
        $set: {
          passwordResetTokenHash: hashToken(token),
          passwordResetExpires: new Date(Date.now() + RESET_MINUTES * 60 * 1000),
        },
      },
    );

    const link = `${process.env.CLIENT_URL}/reset-password?token=${token}`;
    try {
      await sendEmail({
        to: user.email,
        subject: "Reset your CarePoint password",
        text: `Use this link to set a new password (valid for ${RESET_MINUTES} minutes):\n\n${link}\n\nIf you didn't ask for this, you can ignore this email.`,
      });
    } catch (error) {
      console.error("Couldn’t send reset email:", error);
    }
  }

  // Same answer whether or not the email exists
  res.sendStatus(204);
});

// POST /api/auth/reset-password
authRouter.post("/reset-password", async (req, res) => {
  const { token, password } = req.body ?? {};

  if (typeof token !== "string" || typeof password !== "string") {
    res.status(400).json({ message: "This reset link is invalid or has expired. Request a new one." });
    return;
  }
  if (password.length < 8 || password.length > 72) {
    res.status(400).json({ message: "Use between 8 and 72 characters." });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);

  // One atomic step: find a valid, unexpired token, change the password and
  // delete the token. A second use of the same link finds nothing.
  const result = await User.updateOne(
    { passwordResetTokenHash: hashToken(token), passwordResetExpires: { $gt: new Date() } },
    { $set: { passwordHash }, $unset: { passwordResetTokenHash: 1, passwordResetExpires: 1 } },
  );

  if (result.modifiedCount === 0) {
    res.status(400).json({ message: "This reset link is invalid or has expired. Request a new one." });
    return;
  }

  res.sendStatus(204);
});