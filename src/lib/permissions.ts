import type { Role } from "@/types/auth";

export const allowedPages: Record<Role, string[]> = {
  receptionist: ["/dashboard", "/patients", "/appointments", "/billing"],
  doctor: ["/dashboard", "/patients", "/appointments"],
  admin: ["/dashboard", "/patients", "/appointments", "/billing"],
};

export function canVisit(role: Role, pathname: string) {
  return allowedPages[role].some((page) => pathname === page || pathname.startsWith(`${page}/`));
}