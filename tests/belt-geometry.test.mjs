import { test } from "node:test";
import assert from "node:assert/strict";
import { makeGeo, along, centerOf } from "../components/ui/belt-geometry.ts";

test("4 plates at the original spacing collapse to a turntable (no straights)", () => {
  assert.equal(makeGeo(1000, 4, 100, 0.68, 1.35).s, 0);
});

test("4 plates at belt spacing get real straights", () => {
  assert.ok(makeGeo(1000, 4, 100, 0.68, 2.4).s > 0);
});

test("centerOf is always a whole plate index in [0, n)", () => {
  const g = makeGeo(1000, 4, 100, 0.68, 2.4);
  for (let offset = -5000; offset <= 5000; offset += 37.3) {
    const c = centerOf(g, offset);
    assert.ok(Number.isInteger(c) && c >= 0 && c < 4, `offset ${offset} → ${c}`);
  }
});

test("the loop closes: one full lap lands where it started", () => {
  const g = makeGeo(1000, 4, 100, 0.68, 2.4);
  const a = along(g, 0);
  const b = along(g, g.l);
  assert.ok(Math.abs(a.x - b.x) < 1e-9 && Math.abs(a.z - b.z) < 1e-9);
});
