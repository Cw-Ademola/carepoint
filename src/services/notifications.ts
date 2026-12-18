import type { Role } from "@/types/auth";
import type { AppNotification } from "@/types/AppNotification";

let notifications: AppNotification[] = [
  {
    id: "n1",
    message: "Welcome to CarePoint. This is a demo notification.",
    createdAt: new Date().toISOString(),
    read: false,
    roles: ["receptionist", "doctor", "admin"],
  },
];

const wait = () => new Promise((resolve) => setTimeout(resolve, 200));

// Tells the bell to reload (a real app would poll or use a live connection)
function announce() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event("notifications-changed"));
}

export async function getNotifications(role: Role) {
  await wait();
  return notifications
    .filter((n) => n.roles.includes(role))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function addNotification(data: { message: string; roles: Role[] }) {
  notifications = [
    { ...data, id: crypto.randomUUID(), createdAt: new Date().toISOString(), read: false },
    ...notifications,
  ];
  announce();
}

export async function markAllRead(role: Role) {
  await wait();
  notifications = notifications.map((n) => (n.roles.includes(role) ? { ...n, read: true } : n));
  announce();
}