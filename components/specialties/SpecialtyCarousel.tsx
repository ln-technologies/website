"use client";

import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useDragControls, useReducedMotion, type PanInfo } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { SPECIALTIES, stepIndex } from "./data";

// Each service demo is its own chunk; only the one on screen (and its two
// neighbours, warmed in the background) is loaded.
export const loaders = [
  () => import("./web/WebDevSpecialty"),
  () => import("./agentic/AgenticSpecialty"),
  () => import("./apps/AppDevSpecialty"),
  () => import("./custom/CustomSoftwareSpecialty"),
] as const;
const Views = loaders.map((load) => lazy(load));

const ease = [0.22, 1, 0.36, 1] as const;
// How far (px, with a flick's speed counted in) a swipe must travel to turn the slide.
const SWIPE = 90;
// Presses on these keep their own behaviour instead of starting a swipe.
const KEEP = "a, button, input, textarea, select, label, canvas, [contenteditable], [data-no-swipe]";

const slide = {
  enter: (dir: number) => ({ x: dir === 0 ? 0 : dir > 0 ? "14%" : "-14%", opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir > 0 ? "-14%" : "14%", opacity: 0 }),
};

/**
 * The four services, one at a time. Swipe (or drag with a mouse) or use the
 * arrows; after the last comes the first again, and back.
 */
export default function SpecialtyCarousel({ start }: { start: number }) {
  const [[index, dir], setPage] = useState<[number, number]>([start, 0]);
  const top = useRef<HTMLDivElement>(null);
  const drag = useDragControls();
  const reduce = useReducedMotion();
  const total = SPECIALTIES.length;
  const prev = SPECIALTIES[stepIndex(index, -1)];
  const next = SPECIALTIES[stepIndex(index, 1)];

  const turn = (step: 1 | -1) => {
    setPage(([i]) => [stepIndex(i, step), step]);
    // From deep inside a tall demo, bring the new one's start into view.
    const bar = top.current;
    if (bar && bar.getBoundingClientRect().top < 0) {
      bar.scrollIntoView({ behavior: reduce ? "instant" : "smooth", block: "start" });
    }
  };

  // Keep the address shareable (/services?p=3) without adding history entries,
  // and warm the neighbours so a swipe never waits on a download.
  useEffect(() => {
    window.history.replaceState(null, "", `${window.location.pathname}?p=${index + 1}`);
    void loaders[stepIndex(index, 1)]();
    void loaders[stepIndex(index, -1)]();
  }, [index]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const travel = info.offset.x + info.velocity.x * 0.2;
    if (travel <= -SWIPE) turn(1);
    else if (travel >= SWIPE) turn(-1);
  };

  const View = Views[index];
  const arrow =
    "grid size-11 place-items-center rounded-full border border-white/15 text-white/80 transition-colors duration-300 hover:border-ember hover:bg-ember hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember";

  return (
    <div role="region" aria-roledescription="carousel" aria-label="Service demos">
      <div ref={top} className="scroll-mt-24 flex items-center justify-between gap-6">
        <div className="min-w-0 flex-1">
          <p className="text-sm text-white/55 tabular-nums" aria-live="polite">
            <span className="text-white">{String(index + 1).padStart(2, "0")}</span>
            <span className="mx-1.5 text-white/30">/</span>
            {String(total).padStart(2, "0")}
            <span className="sr-only">: {SPECIALTIES[index].name}</span>
          </p>
          {/* Where you are in the loop. The marker glides back to the start after the last. */}
          <div aria-hidden className="relative mt-3 h-px max-w-xs overflow-hidden bg-white/10">
            <motion.span
              className="absolute inset-y-0 left-0 w-1/4 bg-ember"
              initial={false}
              animate={{ x: `${index * 100}%` }}
              transition={{ duration: 0.6, ease }}
            />
          </div>
        </div>
        <p className="hidden text-[13px] text-white/40 md:block">Swipe, drag or use the arrows</p>
        <div className="flex shrink-0 gap-2">
          <button type="button" className={arrow} aria-label={`Previous: ${prev.name}`} onClick={() => turn(-1)}>
            <ArrowLeft size={18} aria-hidden />
          </button>
          <button type="button" className={arrow} aria-label={`Next: ${next.name}`} onClick={() => turn(1)}>
            <ArrowRight size={18} aria-hidden />
          </button>
        </div>
      </div>

      <div className="relative mt-10 overflow-x-clip">
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.div
            key={index}
            custom={dir}
            variants={slide}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.55, ease }}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${total}: ${SPECIALTIES[index].name}`}
            drag="x"
            dragListener={false}
            dragControls={drag}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.22}
            dragMomentum={false}
            onDragEnd={onDragEnd}
            onPointerDown={(e) => {
              if (!(e.target as Element).closest(KEEP)) drag.start(e);
            }}
            style={{ touchAction: "pan-y" }}
            className="w-full"
          >
            <Suspense fallback={<div className="min-h-[640px]" />}>
              <View />
            </Suspense>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-16 flex items-center justify-between gap-4 border-t border-line pt-6">
        <button type="button" onClick={() => turn(-1)} className="group flex min-h-11 items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember">
          <ArrowLeft size={18} aria-hidden className="text-white/50 transition-transform group-hover:-translate-x-1" />
          <span>
            <span className="block text-[13px] text-white/45">Previous</span>
            <span className="block text-lg font-light tracking-tight text-white transition-colors group-hover:text-ember sm:text-xl">{prev.name}</span>
          </span>
        </button>
        <button type="button" onClick={() => turn(1)} className="group flex min-h-11 items-center gap-3 text-right focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember">
          <span>
            <span className="block text-[13px] text-white/45">Next</span>
            <span className="block text-lg font-light tracking-tight text-white transition-colors group-hover:text-ember sm:text-xl">{next.name}</span>
          </span>
          <ArrowRight size={18} aria-hidden className="text-white/50 transition-transform group-hover:translate-x-1" />
        </button>
      </div>
    </div>
  );
}
