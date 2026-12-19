import { Schema, model, type Types } from "mongoose";

interface INotification {
  userId: Types.ObjectId; // who receives it
  message: string;
  readAt: Date | null;
  createdAt?: Date; // added automatically by timestamps: true
}

const notificationSchema = new Schema<INotification>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    message: { type: String, required: true },
    readAt: { type: Date, default: null },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => ({
        id: String(ret._id),
        message: ret.message,
        createdAt: ret.createdAt,
        read: ret.readAt !== null,
      }),
    },
  },
);

// Makes "latest notifications for this user" fast
notificationSchema.index({ userId: 1, createdAt: -1 });

export const Notification = model<INotification>("Notification", notificationSchema);