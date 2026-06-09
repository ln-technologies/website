"use client";

import { useEffect, useState } from "react";

// Returns null until mounted (the viewport is unknown during SSR), then true on
// >= 768px (Tailwind's `md`) and false below. The null phase lets consumers
// render a neutral placeholder and avoids both hydration mismatches and
// double-mounting the Spline canvas on first paint.
export function useIsDesktop(): boolean | null {
  const [isDesktop, setIsDesktop] = useState<boolean | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return isDesktop;
}
