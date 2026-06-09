"use client";

import { Component, ReactNode, useState } from "react";
import dynamic from "next/dynamic";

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
const Spline = dynamic(() => import("@splinetool/react-spline"), {
  ssr: false,
  loading: () => <EmberFallback />,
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

export function SplineScene() {
  const [ready, setReady] = useState(false);

  const handleLoad = () => {
    setReady(true);
    nukeWatermarks();
    setTimeout(nukeWatermarks, 800);
  };

  return (
    <div className="absolute inset-0">
      {!ready && <EmberFallback />}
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
  );
}
