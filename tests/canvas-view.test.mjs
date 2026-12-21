import { test } from "node:test";
import assert from "node:assert/strict";
import {
  MAX_ZOOM,
  MIN_ZOOM,
  clampPan,
  fitView,
  pinch,
  wheelFactor,
  zoomAt,
} from "../components/specialties/custom/canvas-view.ts";

const close = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-9, `${msg ?? ""} ${a} ≈ ${b}`);

test("zoomAt keeps the point under the cursor fixed", () => {
  const v = { x: 30, y: -10, k: 0.8 };
  const at = { x: 200, y: 150 };
  const before = { x: (at.x - v.x) / v.k, y: (at.y - v.y) / v.k };
  const z = zoomAt(v, at, 1.5);
  close(z.k, 1.2);
  close((at.x - z.x) / z.k, before.x, "graph x");
  close((at.y - z.y) / z.k, before.y, "graph y");
});

test("zoom never goes past the limits", () => {
  assert.equal(zoomAt({ x: 0, y: 0, k: 1 }, { x: 0, y: 0 }, 100).k, MAX_ZOOM);
  assert.equal(zoomAt({ x: 0, y: 0, k: 1 }, { x: 0, y: 0 }, 0.001).k, MIN_ZOOM);
});

test("wheel down zooms out, wheel up zooms in, huge deltas are capped", () => {
  assert.ok(wheelFactor(100, 0, false) < 1);
  assert.ok(wheelFactor(-100, 0, false) > 1);
  assert.equal(wheelFactor(5000, 0, false), wheelFactor(300, 0, false));
  // A line-mode notch counts as 16 pixels per line.
  close(wheelFactor(3, 1, false), wheelFactor(48, 0, false));
});

test("pinch: spreading the fingers zooms in around them", () => {
  const start = { x: 0, y: 0, k: 1 };
  const m = { x: 100, y: 100 };
  const v = pinch(start, m, 100, m, 200);
  close(v.k, 2);
  // The graph point that was under the fingers is still under them.
  close((m.x - v.x) / v.k, 100);
  close((m.y - v.y) / v.k, 100);
});

test("pinch: moving both fingers together just pans", () => {
  const v = pinch({ x: 10, y: 20, k: 1.5 }, { x: 100, y: 100 }, 80, { x: 140, y: 70 }, 80);
  close(v.k, 1.5);
  close(v.x, 50);
  close(v.y, -10);
});

test("fitView centres the whole graph on a wide screen without enlarging it", () => {
  const v = fitView({ width: 900, height: 500 }, { width: 1200, height: 800 });
  assert.equal(v.k, 1);
  assert.equal(v.x, 150);
  assert.equal(v.y, 150);
});

test("fitView shrinks to fit, but on a phone stops at a readable zoom and lines up left", () => {
  const desk = fitView({ width: 900, height: 500 }, { width: 700, height: 520 });
  close(desk.k, 652 / 900);
  const phone = fitView({ width: 900, height: 500 }, { width: 330, height: 420 });
  assert.equal(phone.k, 0.4);
  assert.equal(phone.x, 24);
});

test("clampPan keeps part of the graph on screen", () => {
  const content = { width: 900, height: 500 };
  const viewport = { width: 600, height: 400 };
  const far = clampPan({ x: 5000, y: -5000, k: 1 }, content, viewport);
  assert.equal(far.x, 520);
  assert.equal(far.y, -420);
  const fine = clampPan({ x: -100, y: 20, k: 1 }, content, viewport);
  assert.deepEqual(fine, { x: -100, y: 20, k: 1 });
});
