import { UserMenu } from "@/features/auth/UserMenu";
import { NotificationBell } from "@/features/notifications/NotificationBell";
import { MobileNav } from "./MobileNav";

export function TopBar() {
  return (
    <header className="flex items-center justify-between gap-3 border-b border-line bg-surface px-4 py-3">
      <MobileNav />
      <div className="ml-auto flex items-center gap-4">
        <NotificationBell />
        <UserMenu />
      </div>
    </header>
  );
}