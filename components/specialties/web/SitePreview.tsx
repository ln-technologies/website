"use client";

import { motion, type Transition } from "framer-motion";
import { Lock, Menu } from "lucide-react";
import PyramidAnimation from "@/components/PyramidAnimation";
import ThreeObject from "./ThreeObject";
import { inkOn } from "../ink";
import { PALETTES, domainFromName, type EffectId, type PaletteId, type ShapeId } from "./site";

// The visitor's mini website, inside a browser frame. The page is a CSS
// container, so switching to phone width reflows it like a real responsive site.

const EASE: Transition["ease"] = [0.22, 1, 0.36, 1];

// Paper reads as a print-style site, so it gets a serif headline.
const HEADLINE_FONT: Record<PaletteId, string | undefined> = {
  night: undefined,
  paper: "ui-serif, Georgia, 'Times New Roman', serif",
  ocean: undefined,
  forest: undefined,
};

/** Stable pseudo-random −1..1 per index, so Split looks scattered but never jumps between renders. */
function jitter(i: number, salt: number) {
  return (((i * 37 + salt * 11) % 23) - 11) / 11;
}

function Headline({ text, effect }: { text: string; effect: EffectId }) {
  if (effect === "type" || effect === "split") {
    // Words stay unbreakable so a line never wraps mid-word; `i` counts
    // characters across the whole headline to stagger them in order.
    let i = 0;
    return (
      <span aria-label={text}>
        {text.split(/(\s+)/).map((word, w) =>
          /^\s+$/.test(word) ? (
            <span key={w}> </span>
          ) : (
            <span key={w} aria-hidden className="inline-block whitespace-nowrap">
              {[...word].map((ch) => {
                const n = i++;
                return (
                  <motion.span
                    key={n}
                    className="inline-block"
                    initial={
                      effect === "type"
                        ? { opacity: 0 }
                        : { opacity: 0, y: jitter(n, 1) * 40, rotate: jitter(n, 2) * 20 }
                    }
                    animate={{ opacity: 1, y: 0, rotate: 0 }}
                    transition={
                      effect === "type"
                        ? { delay: n * 0.045, duration: 0.01 }
                        : { delay: n * 0.03, type: "spring", stiffness: 260, damping: 18 }
                    }
                  >
                    {ch}
                  </motion.span>
                );
              })}
            </span>
          ),
        )}
      </span>
    );
  }
  return <>{text}</>;
}

export default function SitePreview({
  name,
  tagline,
  palette,
  effect,
  shape,
  device,
  replayKey,
}: {
  name: string;
  tagline: string;
  palette: PaletteId;
  effect: EffectId;
  shape: ShapeId;
  device: "desktop" | "phone";
  replayKey: number;
}) {
  const p = PALETTES[palette];
  const title = name.trim() || "Your business";
  const typed = [...title].length * 0.045;

  // How each block enters, per effect. Typing in the name never replays these:
  // the block is keyed by effect + replayKey only.
  const enter = (order: number) => {
    switch (effect) {
      case "rise":
        return {
          initial: { opacity: 0, y: 24 },
          animate: { opacity: 1, y: 0 },
          transition: { delay: order * 0.09, duration: 0.6, ease: EASE },
        };
      case "blur":
        return {
          initial: { opacity: 0, filter: "blur(12px)", scale: 1.04 },
          animate: { opacity: 1, filter: "blur(0px)", scale: 1 },
          transition: { delay: order * 0.06, duration: 0.9, ease: EASE },
        };
      case "type":
        return {
          initial: { opacity: 0 },
          animate: { opacity: 1 },
          transition: { delay: order === 0 ? 0 : typed + order * 0.1, duration: 0.4 },
        };
      case "split":
        return {
          initial: { opacity: 0, y: 12 },
          animate: { opacity: 1, y: 0 },
          transition: { delay: order === 0 ? 0 : 0.35 + order * 0.08, duration: 0.5, ease: EASE },
        };
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-ink-elev">
      {/* Browser chrome */}
      <div className="flex h-10 items-center gap-3 border-b border-white/5 px-4">
        <div className="flex gap-1.5" aria-hidden>
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/15" />
        </div>
        <div className="mx-auto flex h-6 w-full max-w-xs min-w-0 items-center justify-center gap-1.5 rounded-md bg-white/[0.05] px-3 text-[12px] text-white/55">
          <Lock size={11} aria-hidden className="shrink-0" />
          <span className="truncate">{domainFromName(name)}</span>
        </div>
        <span className="w-[42px]" aria-hidden />
      </div>

      {/* The page, centred in a stage so phone width shows the frame shrinking */}
      <div className="bg-black/40 transition-[padding] duration-500" style={{ padding: device === "phone" ? "16px 0" : 0 }}>
        <div
          className="@container mx-auto overflow-hidden transition-[max-width,background-color,color,border-radius] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            maxWidth: device === "phone" ? 390 : "100%",
            borderRadius: device === "phone" ? 24 : 0,
            background: p.bg,
            color: p.ink,
          }}
        >
          <nav className="flex items-center justify-between px-6 py-4 text-[13px]">
            <span className="max-w-[60%] truncate font-medium">{title}</span>
            <span className="hidden gap-5 @lg:flex" style={{ color: p.muted }}>
              <span>Menu</span>
              <span>Visit</span>
              <span>Our story</span>
            </span>
            <Menu size={18} aria-hidden className="@lg:hidden" style={{ color: p.muted }} />
          </nav>

          <div key={`${effect}-${replayKey}`} className="grid items-center gap-4 px-6 pt-6 pb-10 @xl:grid-cols-[1.15fr_0.85fr] @xl:px-10 @xl:pt-10 @xl:pb-14">
            <div className="min-w-0">
              <motion.h2
                {...enter(0)}
                className="text-[clamp(2rem,8cqi,3.75rem)] leading-[1.02] font-light tracking-[-0.03em] break-words"
                style={{ fontFamily: HEADLINE_FONT[palette] }}
              >
                <Headline text={title} effect={effect} />
              </motion.h2>
              <motion.p {...enter(1)} className="mt-4 max-w-[34ch] text-[15px] leading-relaxed" style={{ color: p.muted }}>
                {tagline.trim() || "Tell people what you do in one line."}
              </motion.p>
              <motion.div {...enter(2)} className="mt-7">
                <span
                  className="inline-flex h-10 items-center rounded-full px-5 text-sm font-medium"
                  style={{ background: p.accent, color: inkOn(p.accent) }}
                >
                  Order ahead
                </span>
              </motion.div>
            </div>

            <motion.div {...enter(3)} className="relative h-[220px] @xl:h-[280px]">
              {(shape === "orb" || shape === "knot") && <ThreeObject shape={shape} accent={p.accent} />}
              {shape === "pyramid" && (
                <div
                  className="grid size-full place-items-center overflow-hidden"
                  // The ASCII pyramid is drawn in white + ember; flip it on light pages so it stays visible.
                  style={{ filter: inkOn(p.bg) === "#000000" ? "invert(1) hue-rotate(180deg)" : undefined }}
                >
                  <PyramidAnimation className="text-[5px]! @xl:text-[6px]!" />
                </div>
              )}
            </motion.div>
          </div>

          <div
            className="grid grid-cols-3 gap-4 border-t px-6 py-4 text-[12px] @xl:px-10"
            style={{ borderColor: `color-mix(in srgb, ${p.ink} 12%, transparent)`, color: p.muted }}
          >
            <span>Open daily</span>
            <span>Order online</span>
            <span>Find us</span>
          </div>
        </div>
      </div>
    </div>
  );
}
