import { api } from "@/lib/api";
import type { AppNotification } from "@/types/AppNotification";

export function getNotifications() {
  return api<AppNotification[]>("/notifications");
}

// Tells the bell to reload straight away
export function refreshNotifications() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event("notifications-changed"));
}

export async function markAllRead() {
  await api<void>("/notifications/read-all", { method: "POST" });
  refreshNotifications();
}