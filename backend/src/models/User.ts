import { Schema, model } from "mongoose";

export const roles = ["receptionist", "doctor", "admin"] as const;
export type Role = (typeof roles)[number];

interface IUser {
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  passwordResetTokenHash?: string;
  passwordResetExpires?: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // select: false means queries leave these out unless you ask for them
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: roles, required: true },
    passwordResetTokenHash: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
  },
  {
    timestamps: true,
    toJSON: {
      // Shape the data to match what the frontend expects
      transform: (_doc, ret) => {
        const { _id, __v, passwordHash, passwordResetTokenHash, passwordResetExpires, ...rest } = ret;
        return { id: String(_id), ...rest };
      },
    },
  },
);

export const User = model<IUser>("User", userSchema);