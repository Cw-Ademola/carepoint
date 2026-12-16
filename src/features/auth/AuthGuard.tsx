"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { canVisit } from "@/lib/permissions";
import { useAuth } from "./AuthProvider";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const allowed = user !== null && canVisit(user.role, pathname);

  useEffect(() => {
    if (isLoading || allowed) return;
    router.replace(user ? "/dashboard" : "/login");
  }, [isLoading, allowed, user, router]);

  if (!allowed) return <p className="p-8 text-muted">Loading…</p>;
  return children;
}