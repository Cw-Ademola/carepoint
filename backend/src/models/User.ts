import { Schema, model } from "mongoose";

export const roles = ["receptionist", "doctor", "admin"] as const;
export type Role = (typeof roles)[number];

// Describes what a user document looks like, for TypeScript
interface IUser {
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // select: false means queries leave this out unless you ask for it
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: roles, required: true },
  },
  {
    timestamps: true, // adds createdAt and updatedAt automatically
    toJSON: {
      // Shape the data to match what the frontend expects
      transform: (_doc, ret) => {
        const { _id, __v, passwordHash, ...rest } = ret;
        return { id: String(_id), ...rest };
      },
    },
  },
);

export const User = model<IUser>("User", userSchema);