"use client";

import { useRef } from "react";
import { Menu, X } from "lucide-react";
import { NavLinks } from "./NavLinks";

export function MobileNav() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const close = () => dialogRef.current?.close();

  return (
    <div className="md:hidden">
      <button type="button" aria-label="Open menu" onClick={() => dialogRef.current?.showModal()} className="p-2">
        <Menu className="size-6" aria-hidden />
      </button>
      <dialog ref={dialogRef} aria-label="Menu" className="m-0 h-dvh max-h-dvh w-72 bg-ink p-4 backdrop:bg-black/50">
        <button type="button" aria-label="Close menu" onClick={close} className="mb-4 p-2 text-white">
          <X className="size-6" aria-hidden />
        </button>
        <NavLinks onNavigate={close} />
      </dialog>
    </div>
  );
}