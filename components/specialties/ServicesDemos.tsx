"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ArrowDown } from "lucide-react";
import { TileTransition, type TileTransitionHandle } from "@/components/ui/tile-transition";
import SpecialtyCarousel, { loaders } from "./SpecialtyCarousel";
import { parseSpecialtyParam } from "./data";

/** Where the tile wave starts: the pointer, or the button's centre for keyboard presses. */
function originOf(e: React.MouseEvent<HTMLElement>) {
  if (e.detail === 0 || (e.clientX === 0 && e.clientY === 0)) {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  return { x: e.clientX, y: e.clientY };
}

const SECTION_ID = "live-demos";

/**
 * The end of the services page: a button that sweeps the ember tile pattern
 * across the screen and opens the live demos underneath it.
 */
export default function ServicesDemos() {
  const [open, setOpen] = useState(false);
  const [start, setStart] = useState(0);
  const tiles = useRef<TileTransitionHandle>(null);

  // Shared links (/services?p=3, and the old /about?p=3) open straight onto that demo.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("p");
    if (p === null) return;
    const i = parseSpecialtyParam(p);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time URL → state sync
    setStart(i);
    setOpen(true);
    void loaders[i]();
    requestAnimationFrame(() => document.getElementById(SECTION_ID)?.scrollIntoView({ block: "start" }));
  }, []);

  const reveal = async (e: React.MouseEvent<HTMLButtonElement>) => {
    const section = () => document.getElementById(SECTION_ID);
    if (open) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      section()?.scrollIntoView({ behavior: reduce ? "instant" : "smooth", block: "start" });
      return;
    }
    const swap = async () => {
      await loaders[start]();
      flushSync(() => setOpen(true));
      const el = section();
      el?.scrollIntoView({ behavior: "instant", block: "start" });
      el?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
    };
    if (tiles.current) await tiles.current.run(swap, { ...originOf(e), label: "Live demos" });
    else await swap();
  };

  return (
    <>
      <div className="mx-auto max-w-7xl px-6 pb-24 sm:px-10">
        <div className="flex flex-col items-start gap-6 border-t border-line pt-14 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-2xl font-light tracking-tight text-white sm:text-3xl">See them in action</p>
            <p className="page-copy mt-2 max-w-[46ch]">
              A live demo of each service, running right here in your browser.
            </p>
          </div>
          <button
            type="button"
            onClick={(e) => void reveal(e)}
            onPointerEnter={() => void loaders[start]()}
            className="group inline-flex min-h-14 shrink-0 items-center gap-3 rounded-full bg-ember px-7 text-[15px] font-medium text-black transition-colors hover:bg-ember-soft focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember"
          >
            {open ? "Back to the demos" : "Open live demos"}
            <ArrowDown size={18} aria-hidden className="transition-transform duration-300 group-hover:translate-y-0.5" />
          </button>
        </div>
      </div>

      {open && (
        <section id={SECTION_ID} aria-labelledby={`${SECTION_ID}-title`} className="scroll-mt-16 border-t border-line">
          <div className="mx-auto max-w-7xl px-6 pt-20 pb-24 sm:px-10">
            <h2 id={`${SECTION_ID}-title`} tabIndex={-1} className="page-title mb-10 focus:outline-none">
              Live demos
            </h2>
            <SpecialtyCarousel start={start} />
          </div>
        </section>
      )}

      <TileTransition ref={tiles} tiles={12} duration={220} labelMs={380} color="#120904" className="[--label:#ff8a3d]" />
    </>
  );
}
