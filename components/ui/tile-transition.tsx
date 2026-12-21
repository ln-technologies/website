"use client";

import { useEffect, useImperativeHandle, useRef, useState, useSyncExternalStore, type Ref } from "react";
import { createPortal } from "react-dom";

export type TileTransitionHandle = {
  /**
   * Covers the screen from a point, runs swap (change the page there, await it if it's async), then uncovers
   * outward from the same point. Resolves once the screen is clear.
   */
  run: (swap: () => void | Promise<void>, options?: { x?: number; y?: number; label?: string }) => Promise<void>;
};

type Props = {
  ref?: Ref<TileTransitionHandle>;
  /** Tiles across the wider side of the screen. */
  tiles?: number;
  /** The tiles' colour. */
  color?: string;
  /** Milliseconds for one tile to grow or shrink. */
  duration?: number;
  /** Milliseconds the new page's name stays on the covered screen. */
  labelMs?: number;
  className?: string;
};

const SCENE = "cubic-bezier(0.76, 0, 0.24, 1)";

const noopSubscribe = () => () => {};

/**
 * A page transition in tiles. From the point you clicked, rounded tiles grow out of dots in a wave until they
 * meet and cover the screen; the page changes underneath, the new page's name shows for a beat, and the tiles
 * shrink back to dots in the same wave, outward from where it started.
 *
 * Rendered into document.body so it covers the fixed Navbar, which lives outside the page's z-10 stacking context.
 */
export function TileTransition({ ref, tiles = 12, color = "#111", duration = 520, labelMs = 900, className = "" }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLParagraphElement>(null);
  const [grid, setGrid] = useState({ cols: tiles, rows: 8 });
  const busy = useRef(false);
  // false on the server and during hydration, true afterwards — portals need document.body.
  const isClient = useSyncExternalStore(noopSubscribe, () => true, () => false);

  useEffect(() => {
    const fit = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const size = Math.max(w, h) / tiles;
      setGrid({ cols: Math.ceil(w / size), rows: Math.ceil(h / size) });
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [tiles]);

  useImperativeHandle(ref, () => ({
    run: async (swap, options = {}) => {
      if (busy.current) return;
      const el = host.current;
      if (!el) {
        await swap();
        return;
      }
      busy.current = true;
      try {
        const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
        const nodes = [...el.querySelectorAll<HTMLElement>("[data-tile]")];
        const { cols, rows } = grid;
        const ox = options.x ?? window.innerWidth / 2;
        const oy = options.y ?? window.innerHeight / 2;
        const cw = window.innerWidth / cols;
        const ch = window.innerHeight / rows;
        // Each tile's delay is its distance from the click, so the wave spreads in a circle.
        const far = Math.max(...[0, window.innerWidth].flatMap((x) => [0, window.innerHeight].map((y) => Math.hypot(x - ox, y - oy))));
        const delay = (i: number) => {
          const x = (i % cols) * cw + cw / 2;
          const y = Math.floor(i / cols) * ch + ch / 2;
          return (Math.hypot(x - ox, y - oy) / far) * duration * 0.9;
        };
        const play = (forward: boolean) =>
          Promise.all(
            nodes.map((n, i) =>
              n.animate(
                forward
                  ? [
                      { scale: 0, borderRadius: "50%" },
                      { scale: 1.06, borderRadius: "0%" },
                    ]
                  : [
                      { scale: 1.06, borderRadius: "0%" },
                      { scale: 0, borderRadius: "50%" },
                    ],
                { duration: reduced ? 1 : duration, delay: reduced ? 0 : delay(i), easing: SCENE, fill: "forwards" },
              ).finished,
            ),
          );
        // Visible, and catching clicks so nothing is pressed mid-change.
        el.style.visibility = "visible";
        el.style.pointerEvents = "auto";
        await play(true);
        await swap();
        // The new page's name, for a beat, on the covered screen.
        if (label.current && options.label && !reduced) {
          label.current.textContent = options.label;
          await label.current.animate(
            [
              { opacity: 0, transform: "translateY(30%)" },
              { opacity: 1, transform: "none", offset: 0.35 },
              { opacity: 1, transform: "none", offset: 0.7 },
              { opacity: 0, transform: "translateY(-30%)" },
            ],
            { duration: labelMs, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
          ).finished;
        }
        await play(false);
        nodes.forEach((n) => n.getAnimations().forEach((a) => a.cancel()));
        el.style.visibility = "hidden";
        el.style.pointerEvents = "";
      } finally {
        busy.current = false;
      }
    },
  }));

  if (!isClient) return null;

  return createPortal(
    <div ref={host} aria-hidden="true" className={`pointer-events-none fixed inset-0 z-[90] grid ${className}`} style={{ visibility: "hidden", gridTemplateColumns: `repeat(${grid.cols}, 1fr)`, gridTemplateRows: `repeat(${grid.rows}, 1fr)` }}>
      {Array.from({ length: grid.cols * grid.rows }, (_, i) => (
        <div key={i} data-tile className="scale-0" style={{ background: color }} />
      ))}
      <p ref={label} className="absolute inset-0 m-auto h-fit px-6 text-center text-[clamp(2.5rem,7vw,6rem)] leading-none font-light tracking-[-0.04em] text-[var(--label,#fff)] opacity-0" />
    </div>,
    document.body,
  );
}

export default TileTransition;
