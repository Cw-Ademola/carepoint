import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth";
import { Notification } from "../models/Notification";

export const notificationsRouter = Router();
notificationsRouter.use(requireAuth);

// GET /api/notifications: the latest 20 for the logged-in user only
notificationsRouter.get("/", async (_req, res) => {
  const items = await Notification.find({ userId: res.locals.user._id })
    .sort({ createdAt: -1 })
    .limit(20);
  res.json(items.map((n) => n.toJSON()));
});

// POST /api/notifications/read-all
notificationsRouter.post("/read-all", async (_req, res) => {
  await Notification.updateMany(
    { userId: res.locals.user._id, readAt: null },
    { readAt: new Date() },
  );
  res.sendStatus(204);
});