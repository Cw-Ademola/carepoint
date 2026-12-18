import type { NextFunction, Request, Response } from "express";
import type { Role } from "../models/User";

export function requireRole(...allowed: Role[]) {
  return (_req: Request, res: Response, next: NextFunction) => {
    const role: Role | undefined = res.locals.user?.role;

    if (!role || !allowed.includes(role)) {
      res.status(403).json({ message: "You don’t have permission to do that." });
      return;
    }
    next();
  };
}