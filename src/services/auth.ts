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

// Still mock until the backend has these routes
const wait = () => new Promise((resolve) => setTimeout(resolve, 700));

export async function requestPasswordReset(email: string) {
  await wait();
  console.log("Mock reset requested for", email);
}

export async function resetPassword(token: string, password: string) {
  await wait();
  if (token !== "demo-token" || password.length < 8) {
    throw new Error("This reset link is invalid. Request a new one.");
  }
}