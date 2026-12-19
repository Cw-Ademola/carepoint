import { api, ApiError } from "@/lib/api";
import type { User } from "@/types/auth";

export function loginUser(email: string, password: string) {
  return api<User>("/auth/login", { method: "POST", body: { email, password } });
}

export function logoutUser() {
  return api<void>("/auth/logout", { method: "POST" });
}

// Returns null when nobody is logged in
export async function getCurrentUser(): Promise<User | null> {
  try {
    return await api<User>("/auth/me");
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) return null;
    throw err;
  }
}

export function requestPasswordReset(email: string) {
  return api<void>("/auth/forgot-password", { method: "POST", body: { email } });
}

export function resetPassword(token: string, password: string) {
  return api<void>("/auth/reset-password", { method: "POST", body: { token, password } });
}