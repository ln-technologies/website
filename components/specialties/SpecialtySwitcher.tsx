"use client";

import { cn } from "@/lib/utils";
import { SPECIALTIES } from "./data";

// Pinned pill under the Navbar. Full names from md up, short names below.
export default function SpecialtySwitcher({
  active,
  onGo,
}: {
  active: number;
  onGo: (i: number, e: React.MouseEvent<HTMLElement>) => void;
}) {
  return (
    <div className="pointer-events-none fixed inset-x-0 top-20 z-40 flex justify-center px-4">
      <nav
        aria-label="Specialties"
        className="pointer-events-auto flex items-center gap-1 rounded-full border border-line bg-ink-elev/90 p-1 shadow-[0_16px_40px_-18px_rgba(0,0,0,0.9)] backdrop-blur-md"
      >
        {SPECIALTIES.map((s, i) => {
          const on = i === active;
          return (
            <button
              key={s.id}
              type="button"
              aria-current={on ? "page" : undefined}
              onClick={(e) => !on && onGo(i, e)}
              className={cn(
                "inline-flex min-h-11 md:min-h-9 items-center rounded-full px-3.5 md:px-4 text-[13px] transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember",
                on ? "bg-ember text-black" : "text-white/65 hover:bg-white/[0.07] hover:text-white",
              )}
            >
              <span className="md:hidden">{s.short}</span>
              <span className="hidden md:inline">{s.name}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
