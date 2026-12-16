"use client";

import { createContext, useContext, useSyncExternalStore } from "react";
import { loginUser } from "@/services/auth";
import type { User } from "@/types/auth";

const KEY = "carepoint-user";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function save(user: User | null) {
  if (user) localStorage.setItem(KEY, JSON.stringify(user));
  else localStorage.removeItem(KEY);
  listeners.forEach((listener) => listener());
}

type AuthValue = {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const stored = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(KEY),
    () => undefined, // the server has no localStorage
  );

  const value: AuthValue = {
    user: stored ? (JSON.parse(stored) as User) : null,
    isLoading: stored === undefined,
    login: async (email, password) => save(await loginUser(email, password)),
    logout: () => save(null),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}