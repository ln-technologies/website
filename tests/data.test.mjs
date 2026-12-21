import { test } from "node:test";
import assert from "node:assert/strict";
import { SPECIALTIES, parseSpecialtyParam, stepIndex } from "../components/specialties/data.ts";

test("four services in the owner's order", () => {
  assert.deepEqual(SPECIALTIES.map((s) => s.name),
    ["Web development", "Agentic workflows", "Application development", "Custom software"]);
});
test("parseSpecialtyParam maps 1..4 to 0..3, anything else to 0", () => {
  assert.equal(parseSpecialtyParam("1"), 0);
  assert.equal(parseSpecialtyParam("4"), 3);
  for (const bad of [null, "", "0", "5", "-1", "2.5", "abc", " 2"]) assert.equal(parseSpecialtyParam(bad), 0, String(bad));
});
test("stepIndex loops forward from the last to the first", () => {
  assert.equal(stepIndex(0, 1), 1);
  assert.equal(stepIndex(3, 1), 0);
});
test("stepIndex loops backward from the first to the last", () => {
  assert.equal(stepIndex(0, -1), 3);
  assert.equal(stepIndex(2, -1), 1);
});
