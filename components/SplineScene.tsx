"use client";

import { Component, ReactNode, useState } from "react";
import dynamic from "next/dynamic";
import type { Application } from "@splinetool/runtime";

// ─── Error boundary ────────────────────────────────────────────────────────

interface EBProps {
  children: ReactNode;
  fallback: ReactNode;
}
export class SplineErrorBoundary extends Component<
  EBProps,
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

// ─── Fallback (matches the orange ember palette) ───────────────────────────

export function EmberFallback() {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="relative w-80 h-80">
        <div
          className="absolute inset-0 rounded-full bg-ember/30 blur-[80px]"
          style={{ animation: "pulse 4s ease-in-out infinite" }}
        />
        <div
          className="absolute inset-12 rounded-full bg-ember/40 blur-[60px]"
          style={{ animation: "pulse 3s ease-in-out infinite" }}
        />
        <div className="absolute inset-24 rounded-full bg-ember-soft blur-[20px] opacity-80" />
      </div>
    </div>
  );
}

// Spline ships ~600 KB of WebGL/runtime code that is purely decorative here.
// Lazy-load it client-side so the LCP text + CTA paint without waiting for it.
// No loading placeholder here: SplineScene already keeps the ember glow
// underneath until the scene is ready, and a second one would double it.
const Spline = dynamic(() => import("@splinetool/react-spline"), {
  ssr: false,
  loading: () => null,
});

const SCENE_URL =
  "https://prod.spline.design/aA0kuGTPZATnwaaI/scene.splinecode";

// Aggressively strip Spline's injected watermark from the DOM. The CSS rule
// alone misses it because the runtime mounts the badge with hashed class names
// after onLoad fires.
function nukeWatermarks() {
  if (typeof document === "undefined") return;
  const selectors = [
    'a[href*="spline.design"]',
    'a[href*="spline.app"]',
    'a[href*="splinedesign"]',
    '[class*="watermark" i]',
    '[class*="spline-logo" i]',
    '[id*="spline-watermark" i]',
  ];
  document.querySelectorAll(selectors.join(",")).forEach((el) => el.remove());
}

// ─── Spline canvas — no parent transforms, stays crisp ─────────────────────

const FADE = "opacity 700ms cubic-bezier(0.22, 1, 0.36, 1)";
// The scene bakes in a film-grain pass: on a black backdrop it still paints
// specks of 1–25/255, which reads as dark grey next to the pure-black pages.
// This maps everything up to ~20/255 to black and leaves the orange within a
// few percent (out = 0.91 × ((in − 0.5) × 1.2 + 0.5)).
const GRAIN_TO_BLACK = "contrast(1.2) brightness(0.91)";

export function SplineScene() {
  const [ready, setReady] = useState(false);
  // Once the fade has finished, drop the glow: its blurred, pulsing layers keep
  // repainting even at opacity 0.
  const [glowGone, setGlowGone] = useState(false);

  const handleLoad = (app: Application) => {
    // Every page is pure black; make sure the scene's clear colour is too.
    app.setBackgroundColor("#000000");
    setReady(true);
    nukeWatermarks();
    setTimeout(nukeWatermarks, 800);
  };

  // The ember glow stays underneath and the scene fades in over it, instead
  // of the canvas popping in the moment it's ready. If the scene never loads,
  // the glow simply stays.
  return (
    <div className="absolute inset-0">
      {!glowGone && (
        <div
          className="absolute inset-0"
          style={{ opacity: ready ? 0 : 1, transition: FADE }}
          onTransitionEnd={(e) => {
            if (ready && e.target === e.currentTarget) setGlowGone(true);
          }}
        >
          <EmberFallback />
        </div>
      )}
      <div
        className="absolute inset-0"
        style={{ opacity: ready ? 1 : 0, transition: FADE, filter: GRAIN_TO_BLACK }}
      >
        <Spline
          scene={SCENE_URL}
          onLoad={handleLoad}
          style={{
            width: "100%",
            height: "100%",
            // canvas is purely decorative — let wheel/touch events scroll the page
            pointerEvents: "none",
          }}
        />
      </div>
    </div>
  );
}
