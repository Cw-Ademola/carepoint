import { mockUsers } from "@/mocks/users";
import type { User } from "@/types/auth";

// Pretend we're waiting for a server
const wait = () => new Promise((resolve) => setTimeout(resolve, 700));

export async function loginUser(email: string, password: string): Promise<User> {
  await wait();
  const user = mockUsers.find((u) => u.email === email.trim().toLowerCase());
  if (!user || password !== "password123") {
    throw new Error("Email or password is incorrect.");
  }
  return user;
}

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