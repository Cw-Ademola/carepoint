"use client";

import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useAuth } from "./AuthProvider";

export function UserMenu() {
  const { user, logout } = useAuth();
  if (!user) return null;

  return (
    <div className="flex items-center gap-3">
      <div className="text-right text-sm">
        <p className="font-bold">{user.name}</p>
        <p className="capitalize text-muted">{user.role}</p>
      </div>
      <Button variant="secondary" onClick={logout} aria-label="Log out">
        <LogOut className="size-4" aria-hidden />
      </Button>
    </div>
  );
}