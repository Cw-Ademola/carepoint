import type { User } from "@/types/auth";

export const mockUsers: User[] = [
  { id: "1", name: "Ada Demo", email: "reception@carepoint.test", role: "receptionist" },
  { id: "2", name: "Dr. Tunde Demo", email: "doctor@carepoint.test", role: "doctor" },
  { id: "3", name: "Zainab Demo", email: "admin@carepoint.test", role: "admin" },
];