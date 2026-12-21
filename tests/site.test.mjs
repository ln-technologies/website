import { test } from "node:test";
import assert from "node:assert/strict";
import { domainFromName, PALETTES, EFFECTS, SHAPES } from "../components/specialties/web/site.ts";

test("domainFromName slugs names", () => {
  assert.equal(domainFromName("Juniper Coffee"), "juniper-coffee.com");
  assert.equal(domainFromName("  Café  Olé!! "), "cafe-ole.com");
  assert.equal(domainFromName("Tom's Bikes & Co."), "toms-bikes-co.com");
});
test("domainFromName falls back when nothing usable", () => {
  for (const s of ["", "   ", "%%%", "🍕🍕"]) assert.equal(domainFromName(s), "your-business.com");
});
test("domainFromName caps the slug at 30 chars with no trailing dash", () => {
  const d = domainFromName("The Very Long Name Of A Neighbourhood Bakery");
  const slug = d.replace(/\.com$/, "");
  assert.ok(slug.length <= 30);
  assert.ok(!slug.endsWith("-"));
});
test("option lists", () => {
  assert.deepEqual(Object.keys(PALETTES), ["night", "paper", "ocean", "forest"]);
  assert.deepEqual(EFFECTS.map((e) => e.label), ["Rise", "Type", "Blur", "Split"]);
  assert.deepEqual(SHAPES.map((s) => s.label), ["None", "Orb", "Knot", "Pyramid"]);
});
