"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useIsDesktop } from "@/lib/useIsDesktop";
import { SplineScene, SplineErrorBoundary, EmberFallback } from "./SplineScene";

// ─── Hero ──────────────────────────────────────────────────────────────────
//
// Background ownership depends on viewport:
//   - desktop (isDesktop === true): the persistent layer in the root layout
//     provides the Spline scene. We render NO canvas here (avoids a second
//     WebGL context) and keep the section transparent so the fixed background
//     shows through.
//   - mobile (false): render the scene per-page here, as before.
//   - unknown (null, pre-mount): a neutral ember fallback.
export default function Hero() {
  const isDesktop = useIsDesktop();
  // On mobile, defer the ~600KB three.js bundle until the main thread is idle so
  // the LCP text + CTA paint first. Desktop uses the persistent background.
  const [splineReady, setSplineReady] = useState(false);

  useEffect(() => {
    if (isDesktop !== false) return;
    if (window.requestIdleCallback) {
      const handle = window.requestIdleCallback(() => setSplineReady(true), {
        timeout: 2500,
      });
      return () => window.cancelIdleCallback(handle);
    }
    const handle = window.setTimeout(() => setSplineReady(true), 1200);
    return () => window.clearTimeout(handle);
  }, [isDesktop]);

  return (
    // NOTE: `md:bg-transparent` (>=768px) must stay in lockstep with the
    // `(min-width: 768px)` query in useIsDesktop(). On desktop the section is
    // transparent so the layout's persistent Spline shows through; below md it
    // stays opaque `bg-ink` and Hero mounts its own scene. Changing one
    // threshold without the other would leave a black hero with no background.
    <section className="relative w-full h-dvh min-h-[640px] sm:min-h-[760px] overflow-hidden bg-ink md:bg-transparent">
      {isDesktop === false && (
        <div className="absolute inset-0">
          {splineReady ? (
            <SplineErrorBoundary fallback={<EmberFallback />}>
              <SplineScene />
            </SplineErrorBoundary>
          ) : (
            <EmberFallback />
          )}
        </div>
      )}
      {isDesktop === null && (
        <div className="absolute inset-0">
          <EmberFallback />
        </div>
      )}

      {/* Vignette + bottom fade for legibility */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at 20% 60%, rgba(0,0,0,0.6) 0%, transparent 50%), linear-gradient(to bottom, transparent 60%, #000 calc(100% - 52px))",
        }}
      />

      {/* Overlay copy — bottom-left, minimal, matches reference */}
      <div className="absolute inset-0 flex flex-col justify-end pointer-events-none">
        <div className="max-w-7xl w-full mx-auto px-6 sm:px-10 pb-20 sm:pb-28">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-xl pointer-events-auto"
          >
            <p className="page-kicker mb-5">
              ln — we only take positive inputs
            </p>

            <h1 className="page-title mb-6">
              Engineering<br />
              the future,<br />
              <span className="italic">
                line by line.
              </span>
            </h1>

            <p className="page-copy max-w-md mb-8">
              We design and build custom software, web apps, and SaaS products
              with the obsession of craftsmen and the precision of engineers.
            </p>

            <div className="flex items-center gap-6">
              <Link
                href="/contact"
                className="group inline-flex items-center gap-2 px-6 py-3 bg-white text-black rounded-full text-sm font-medium hover:bg-ember hover:text-white transition-all"
              >
                Start a project
                <ArrowUpRight
                  size={15}
                  className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                />
              </Link>
              <Link
                href="/services"
                className="inline-flex items-center min-h-11 px-2 text-white/70 hover:text-white text-sm font-light underline-offset-4 hover:underline transition-colors"
              >
                Explore work
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
