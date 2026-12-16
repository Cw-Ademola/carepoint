import { Bell } from "lucide-react";
import { UserMenu } from "@/features/auth/UserMenu";
import { MobileNav } from "./MobileNav";

export function TopBar() {
  return (
    <header className="flex items-center justify-between gap-3 border-b border-line bg-surface px-4 py-3">
      <MobileNav />
      <div className="ml-auto flex items-center gap-4">
        <button type="button" aria-label="Notifications" className="p-2">
          <Bell className="size-5" aria-hidden />
        </button>
        <UserMenu />
      </div>
    </header>
  );
}