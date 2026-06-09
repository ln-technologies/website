"use client";

import { usePathname } from "next/navigation";
import { useIsDesktop } from "@/lib/useIsDesktop";
import { SplineScene, SplineErrorBoundary, EmberFallback } from "./SplineScene";

// Desktop-only persistent hero background. Mounted once in the root layout and
// never unmounted, so the Spline scene's WebGL context stays warm — returning
// to "/" is instant with zero re-init. On non-home routes it's hidden (opacity
// 0) but kept mounted. On mobile this renders nothing; `Hero` renders the scene
// per-page there, preserving today's behavior and avoiding a long-lived WebGL
// context on memory-constrained phones.
export default function PersistentSplineBackground() {
  const pathname = usePathname() || "/";
  const isDesktop = useIsDesktop();
  const onHome = pathname === "/";

  if (isDesktop !== true) return null;

  return (
    <div
      aria-hidden
      className="fixed inset-0 z-0 pointer-events-none transition-opacity duration-300"
      style={{ opacity: onHome ? 1 : 0 }}
    >
      <SplineErrorBoundary fallback={<EmberFallback />}>
        <SplineScene />
      </SplineErrorBoundary>
    </div>
  );
}
