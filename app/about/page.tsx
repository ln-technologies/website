"use client";

import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useSearchParams } from "next/navigation";
import Footer from "@/components/Footer";
import TechStack from "@/components/TechStack";
import { TileTransition, type TileTransitionHandle } from "@/components/ui/tile-transition";
import SpecialtySwitcher from "@/components/specialties/SpecialtySwitcher";
import { SPECIALTIES, nextIndex, parseSpecialtyParam, planSwap } from "@/components/specialties/data";

// Each specialty is its own chunk; only the visible one has to load before first paint.
const loaders = [
  () => import("@/components/specialties/web/WebDevSpecialty"),
  () => import("@/components/specialties/agentic/AgenticSpecialty"),
  () => import("@/components/specialties/apps/AppDevSpecialty"),
  () => import("@/components/specialties/custom/CustomSoftwareSpecialty"),
] as const;
const Views = loaders.map((load) => lazy(load));

type Origin = { x: number; y: number };

/** Where the wave starts: the pointer, or the button's centre for keyboard presses. */
function originOf(e: React.MouseEvent<HTMLElement>): Origin {
  if (e.detail === 0 || (e.clientX === 0 && e.clientY === 0)) {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  return { x: e.clientX, y: e.clientY };
}

function specialtyInUrl(): number {
  return parseSpecialtyParam(new URLSearchParams(window.location.search).get("p"));
}

/** Resolves with the new page's heading once React has painted it (or null after `timeout`). */
function waitForTitle(id: string, timeout = 1500): Promise<HTMLElement | null> {
  return new Promise((resolve) => {
    const start = performance.now();
    const tick = () => {
      const el = document.querySelector<HTMLElement>(`[data-specialty-title="${id}"]`);
      if (el || performance.now() - start > timeout) return resolve(el);
      requestAnimationFrame(tick);
    };
    tick();
  });
}

function SpecialtiesPageInner() {
  const searchParams = useSearchParams();
  const [at, setAt] = useState(() => parseSpecialtyParam(searchParams.get("p")));
  const atRef = useRef(at);
  const switching = useRef(false);
  const mounted = useRef(false);
  const tiles = useRef<TileTransitionHandle>(null);

  // Cover → swap → reveal. A request made while a wave is running is dropped,
  // then the loop re-checks the URL (back/forward mid-wave) so the page always
  // ends up matching it.
  const go = useCallback(async (first: number, origin?: Origin) => {
    if (switching.current) return;
    switching.current = true;
    try {
      let target = first;
      let from = origin;
      for (let guard = 0; guard < 3 && mounted.current && target !== atRef.current; guard++) {
        const searchAtStart = window.location.search;
        const opts = { ...from, label: SPECIALTIES[target].name };
        const swap = async () => {
          const plan = planSwap({
            mounted: mounted.current,
            path: window.location.pathname,
            searchAtStart,
            searchNow: window.location.search,
            target,
          });
          if (!plan) return; // Left /about mid-wave: touch nothing on the next page.
          const i = plan.index;
          opts.label = SPECIALTIES[i].name; // The overlay reads the label after swap().
          await loaders[i]();
          if (!mounted.current) return;
          flushSync(() => setAt(i));
          atRef.current = i;
          window.scrollTo({ top: 0, behavior: "instant" });
          if (plan.push) window.history.pushState(null, "", `/about?p=${i + 1}`);
          const heading = await waitForTitle(SPECIALTIES[i].id);
          heading?.focus({ preventScroll: true });
        };
        const t = tiles.current;
        if (t) await t.run(swap, opts);
        else await swap();
        from = undefined;
        target = specialtyInUrl();
      }
    } catch (err) {
      console.error("Specialty switch failed", err);
    } finally {
      switching.current = false;
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  // Browser back/forward and the Navbar's "Specialties" link change the URL.
  useEffect(() => {
    const want = parseSpecialtyParam(searchParams.get("p"));
    if (want !== atRef.current) void go(want);
  }, [searchParams, go]);

  // Warm the other specialties' code once the browser is idle.
  useEffect(() => {
    const preload = () => loaders.forEach((load) => void load());
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(preload, { timeout: 4000 });
      return () => window.cancelIdleCallback(id);
    }
    const t = setTimeout(preload, 1500);
    return () => clearTimeout(t);
  }, []);

  const View = Views[at];

  return (
    <>
      <main className="min-h-dvh bg-ink">
        <SpecialtySwitcher active={at} onGo={(i, e) => void go(i, originOf(e))} />
        <Suspense fallback={<div className="min-h-dvh" />}>
          <View key={at} onNext={(e) => void go(nextIndex(at), originOf(e))} />
        </Suspense>
        <TechStack showHeader={false} compact />
      </main>
      <Footer mobileSlim />
      <TileTransition
        ref={tiles}
        tiles={12}
        duration={420}
        labelMs={700}
        color="#ff6b1a"
        className="[--label:#000]"
      />
    </>
  );
}

export default function SpecialtiesPage() {
  return (
    <Suspense fallback={<main className="min-h-dvh bg-ink" />}>
      <SpecialtiesPageInner />
    </Suspense>
  );
}
