// Pan and zoom maths for the Automations canvas (scroll wheel on a computer,
// drag and pinch on a phone). Dependency-free so Node's test runner can import it.
//
// A view is a translate (x, y) in viewport pixels plus a zoom k, applied to the
// graph as `translate(x, y) scale(k)` with its origin at the top-left.

export type View = { x: number; y: number; k: number };
export type Size = { width: number; height: number };
export type Point = { x: number; y: number };

export const MIN_ZOOM = 0.2;
export const MAX_ZOOM = 2.5;

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

export const clampZoom = (k: number) => clamp(k, MIN_ZOOM, MAX_ZOOM);

/** Zoom by `factor`, keeping the graph point under `at` (viewport pixels) where it is. */
export function zoomAt(v: View, at: Point, factor: number): View {
  const k = clampZoom(v.k * factor);
  const r = k / v.k;
  return { k, x: at.x - (at.x - v.x) * r, y: at.y - (at.y - v.y) * r };
}

/**
 * One wheel event → zoom factor. Line and page deltas are turned into pixels,
 * big jumps are capped, and a trackpad pinch (which the browser reports as a
 * wheel with ctrlKey and small deltas) gets a stronger multiplier.
 */
export function wheelFactor(deltaY: number, deltaMode: number, ctrlKey: boolean): number {
  const px = clamp(deltaY * (deltaMode === 1 ? 16 : deltaMode === 2 ? 400 : 1), -300, 300);
  return Math.exp(-px * (ctrlKey ? 0.01 : 0.0015));
}

export const midpoint = (a: Point, b: Point): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

/**
 * Two-finger gesture. `start` is the view when the second finger landed, with
 * the fingers' midpoint `m0` and spread `d0` at that moment. The graph point
 * that was under `m0` follows the fingers to `m1`, and the zoom follows the spread.
 */
export function pinch(start: View, m0: Point, d0: number, m1: Point, d1: number): View {
  const k = clampZoom(start.k * (d1 / Math.max(d0, 1)));
  const gx = (m0.x - start.x) / start.k;
  const gy = (m0.y - start.y) / start.k;
  return { k, x: m1.x - gx * k, y: m1.y - gy * k };
}

/**
 * The starting view: the whole graph, centred, never enlarged past 100%. On a
 * narrow screen the zoom stops at `minK` so the boxes stay readable, and the
 * graph lines up on the left instead (its start is there).
 */
export function fitView(content: Size, viewport: Size, pad = 24, minK = 0.4): View {
  const fit = Math.min(1, (viewport.width - pad * 2) / content.width, (viewport.height - pad * 2) / content.height);
  const k = clampZoom(Math.max(fit, minK));
  const w = content.width * k;
  const h = content.height * k;
  return {
    k,
    x: w <= viewport.width - pad * 2 ? (viewport.width - w) / 2 : pad,
    y: (viewport.height - h) / 2,
  };
}

/** Keep at least `keep` pixels of the graph on screen, so it can't be dragged away and lost. */
export function clampPan(v: View, content: Size, viewport: Size, keep = 80): View {
  const w = content.width * v.k;
  const h = content.height * v.k;
  const kx = Math.min(keep, w);
  const ky = Math.min(keep, h);
  return {
    k: v.k,
    x: clamp(v.x, kx - w, viewport.width - kx),
    y: clamp(v.y, ky - h, viewport.height - ky),
  };
}
