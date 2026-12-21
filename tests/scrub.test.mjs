import { test } from "node:test";
import assert from "node:assert/strict";
import { scrub, SAMPLE_TEXT } from "../components/specialties/custom/scrub.ts";

const ALL = ["email", "phone", "card", "address"];
const joined = (r) => r.segments.map((s) => s.text).join("");

test("email", () => {
  const r = scrub("Mail jane.doe@example.com now", ALL);
  assert.equal(r.counts.email, 1);
  assert.equal(r.cleaned, "Mail [email hidden] now");
});
test("phone formats", () => {
  for (const p of ["(703) 555-0142", "703-555-0142", "+1 703 555 0142", "703.555.0142"])
    assert.equal(scrub(`call ${p} today`, ALL).counts.phone, 1, p);
});
test("Luhn-valid card counts as card, not phone", () => {
  const r = scrub("card 4111 1111 1111 1111 ok", ALL);
  assert.equal(r.counts.card, 1);
  assert.equal(r.counts.phone, 0);
});
test("Luhn-invalid 16 digits is not a card", () => {
  assert.equal(scrub("ref 1234 5678 9012 3456", ALL).counts.card, 0);
});
test("street address", () => {
  assert.equal(scrub("Ship to 1420 Maple Grove Ave, Leesburg", ALL).counts.address, 1);
});
test("only enabled kinds are hidden", () => {
  const r = scrub("a@b.co or 703-555-0142", ["email"]);
  assert.equal(r.counts.phone, 0);
  assert.match(r.cleaned, /703-555-0142/);
});
test("segments always rebuild the original text", () => {
  for (const t of [SAMPLE_TEXT, "", "no secrets here"]) assert.equal(joined(scrub(t, ALL)), t);
});
test("empty text", () => {
  const r = scrub("", ALL);
  assert.equal(r.cleaned, "");
  assert.deepEqual(r.counts, { email: 0, phone: 0, card: 0, address: 0 });
});
test("sample text hides something of every kind", () => {
  const { counts } = scrub(SAMPLE_TEXT, ALL);
  for (const k of ALL) assert.ok(counts[k] >= 1, k);
});
test("handles dense 5000-char input", () => {
  const t = "x@y.io ".repeat(800).slice(0, 5000);
  const r = scrub(t, ALL);
  assert.equal(r.counts.email, Math.floor(5000 / 7));
  assert.equal(joined(r), t);
});
test("describeCounts reads naturally", async () => {
  const { describeCounts } = await import("../components/specialties/custom/scrub.ts");
  assert.equal(describeCounts({ email: 0, phone: 0, card: 0, address: 0 }), "Nothing to hide yet");
  assert.equal(describeCounts({ email: 2, phone: 0, card: 0, address: 0 }), "Hid 2 emails");
  assert.equal(describeCounts({ email: 1, phone: 1, card: 0, address: 1 }), "Hid 1 email, 1 phone number and 1 address");
  assert.equal(describeCounts({ email: 0, phone: 0, card: 2, address: 2 }), "Hid 2 card numbers and 2 addresses");
});
test("card followed or preceded by other digits is still hidden", () => {
  for (const [t, kept] of [
    ["Card 4242 4242 4242 4242 05/27 cvv 123", "05/27"],
    ["4242 4242 4242 4242 123", "123"],
    ["4242-4242-4242-4242 12/27", "12/27"],
    ["order 12 4242 4242 4242 4242", "order 12"],
  ]) {
    const r = scrub(t, ALL);
    assert.equal(r.counts.card, 1, t);
    assert.ok(!r.cleaned.includes("4242"), t);
    assert.ok(r.cleaned.includes(kept), t);
    assert.equal(joined(r), t);
  }
});
