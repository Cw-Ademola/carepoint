import type { Role } from "@/types/auth";

export type AppNotification = {
  id: string;
  message: string;
  createdAt: string; // ISO date and time
  read: boolean;
  roles: Role[]; // who should see it
};