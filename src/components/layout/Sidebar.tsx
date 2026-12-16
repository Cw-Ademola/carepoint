import { NavLinks } from "./NavLinks";

export function Sidebar() {
  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 bg-ink p-4 md:block">
      <p className="mb-8 px-3 text-xl font-bold text-white">CarePoint</p>
      <NavLinks />
    </aside>
  );
}