export type Role = "receptionist" | "doctor" | "admin";

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
};