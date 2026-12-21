import { test } from "node:test";
import assert from "node:assert/strict";
import { SPECIALTIES, parseSpecialtyParam, nextIndex } from "../components/specialties/data.ts";

test("four specialties in the owner's order", () => {
  assert.deepEqual(SPECIALTIES.map((s) => s.name),
    ["Web development", "Agentic workflows", "Application development", "Custom software"]);
  assert.deepEqual(SPECIALTIES.map((s) => s.short), ["Web", "Agents", "Apps", "Custom"]);
});
test("parseSpecialtyParam maps 1..4 to 0..3, anything else to 0", () => {
  assert.equal(parseSpecialtyParam("1"), 0);
  assert.equal(parseSpecialtyParam("4"), 3);
  for (const bad of [null, "", "0", "5", "-1", "2.5", "abc", " 2"]) assert.equal(parseSpecialtyParam(bad), 0, String(bad));
});
test("nextIndex wraps", () => {
  assert.equal(nextIndex(0), 1);
  assert.equal(nextIndex(3), 0);
});

test("planSwap: leaving the page mid-wave does nothing", async () => {
  const { planSwap } = await import("../components/specialties/data.ts");
  assert.equal(planSwap({ mounted: false, path: "/about", searchAtStart: "", searchNow: "", target: 1 }), null);
  assert.equal(planSwap({ mounted: true, path: "/", searchAtStart: "", searchNow: "", target: 1 }), null);
});

test("planSwap: normal switch pushes the new address", async () => {
  const { planSwap } = await import("../components/specialties/data.ts");
  assert.deepEqual(planSwap({ mounted: true, path: "/about", searchAtStart: "", searchNow: "", target: 1 }), { index: 1, push: true });
  assert.deepEqual(planSwap({ mounted: true, path: "/about", searchAtStart: "?p=2", searchNow: "?p=2", target: 1 }), { index: 1, push: false });
});

test("planSwap: back/forward pressed mid-wave wins and nothing is pushed", async () => {
  const { planSwap } = await import("../components/specialties/data.ts");
  assert.deepEqual(planSwap({ mounted: true, path: "/about", searchAtStart: "?p=1", searchNow: "?p=3", target: 1 }), { index: 2, push: false });
  assert.deepEqual(planSwap({ mounted: true, path: "/about", searchAtStart: "?p=3", searchNow: "", target: 3 }), { index: 0, push: false });
});
