import type { Types } from "mongoose";
import { Notification } from "../models/Notification";
import { User, type Role } from "../models/User";

type Audience = { roles?: Role[]; userIds?: Types.ObjectId[] };

export async function notify(message: string, { roles = [], userIds = [] }: Audience) {
  try {
    const recipients = await User.find({
      $or: [{ role: { $in: roles } }, { _id: { $in: userIds } }],
    }).select("_id");

    if (recipients.length === 0) return;
    await Notification.insertMany(recipients.map((user) => ({ userId: user._id, message })));
  } catch (error) {
    // A failed notification must never make a booking or payment fail
    console.error("Couldn’t create notifications:", error);
  }
}