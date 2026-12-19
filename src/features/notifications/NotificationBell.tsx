"use client";

import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/features/auth/AuthProvider";
import { cn } from "@/lib/cn";
import { getNotifications, markAllRead } from "@/services/notifications";
import type { AppNotification } from "@/types/AppNotification";

const POLL_MS = 30_000;

export function NotificationBell() {
  const { user } = useAuth();
  const userId = user?.id;
  const [items, setItems] = useState<AppNotification[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!userId) return;
    let active = true;

    const load = () =>
      getNotifications()
        .then((data) => {
          if (active) setItems(data);
        })
        .catch(() => {}); // a failed refresh is fine; try again next time

    load();
    const timer = setInterval(load, POLL_MS);
    window.addEventListener("notifications-changed", load);

    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener("notifications-changed", load);
    };
  }, [userId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!userId) return null;
  const unread = items.filter((n) => !n.read).length;

  return (
    <div className="relative">
      <button
        type="button"
        aria-label={`Notifications, ${unread} unread`}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="relative p-2"
      >
        <Bell className="size-5" aria-hidden />
        {unread > 0 && (
          <span className="absolute right-0 top-0 grid size-4 place-items-center rounded-full bg-danger text-[10px] font-bold text-white">
            {unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-20 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-line bg-surface p-3 shadow-lg">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-bold">Notifications</h2>
            {unread > 0 && (
              <Button
                variant="secondary"
                className="px-2 py-1"
                onClick={() => markAllRead().catch(() => {})}
              >
                Mark all read
              </Button>
            )}
          </div>
          {items.length === 0 && <p className="text-sm text-muted">Nothing new.</p>}
          <ul className="max-h-72 divide-y divide-line overflow-y-auto">
            {items.map((n) => (
              <li key={n.id} className={cn("py-2 text-sm", !n.read && "font-bold")}>
                <p>{n.message}</p>
                <p className="text-xs font-normal text-muted">
                  {new Date(n.createdAt).toLocaleString("en-NG", {
                    day: "numeric",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}