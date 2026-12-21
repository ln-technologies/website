import { test } from "node:test";
import assert from "node:assert/strict";
import { LIMITS, checkLimits, memoryCounter, hashId } from "../lib/rate-limit.ts";

// 2026-12-21T12:00:00Z: mid-day, so 10-minute and daily windows are easy to reason about.
const NOON = Date.UTC(2026, 11, 21, 12, 0, 0);
const MIN = 60_000;

test("limits match the owner's balanced choice", () => {
  assert.deepEqual(LIMITS, {
    ipBurst: { max: 3, windowSec: 600 },
    ipDaily: { max: 10, windowSec: 86400 },
    recipientDaily: { max: 2, windowSec: 86400 },
    siteDaily: { max: 40, windowSec: 86400 },
  });
});

test("a 4th send from one visitor within 10 minutes is blocked", async () => {
  const c = memoryCounter(() => NOON);
  for (let i = 0; i < 3; i++) {
    assert.deepEqual(await checkLimits({ ip: "a", recipient: `r${i}` }, c, NOON), { ok: true });
  }
  const r = await checkLimits({ ip: "a", recipient: "r9" }, c, NOON);
  assert.equal(r.ok, false);
  assert.equal(r.reason, "visitor");
  assert.ok(r.retryAfterSec >= 1 && r.retryAfterSec <= 600);
});

test("an 11th send from one visitor in a day is blocked", async () => {
  let now = Date.UTC(2026, 11, 21, 0, 5, 0);
  const c = memoryCounter(() => now);
  for (let i = 0; i < 10; i++) {
    assert.equal((await checkLimits({ ip: "a", recipient: `r${i}` }, c, now)).ok, true, `send ${i + 1}`);
    now += 11 * MIN;
  }
  const r = await checkLimits({ ip: "a", recipient: "r99" }, c, now);
  assert.equal(r.reason, "visitor");
});

test("a 3rd confirmation to one address in a day is blocked", async () => {
  const c = memoryCounter(() => NOON);
  assert.equal((await checkLimits({ ip: "a", recipient: "r" }, c, NOON)).ok, true);
  assert.equal((await checkLimits({ ip: "b", recipient: "r" }, c, NOON)).ok, true);
  const r = await checkLimits({ ip: "c", recipient: "r" }, c, NOON);
  assert.equal(r.reason, "recipient");
});

test("the 41st send of the day site-wide is blocked", async () => {
  const c = memoryCounter(() => NOON);
  for (let i = 0; i < 40; i++) {
    assert.equal((await checkLimits({ ip: `ip${i}`, recipient: `r${i}` }, c, NOON)).ok, true);
  }
  const r = await checkLimits({ ip: "new", recipient: "new" }, c, NOON);
  assert.equal(r.reason, "site");
  assert.ok(r.retryAfterSec > 0 && r.retryAfterSec <= 43200);
});

test("limits reset on a new UTC day", async () => {
  let now = NOON;
  const c = memoryCounter(() => now);
  for (let i = 0; i < 40; i++) await checkLimits({ ip: `ip${i}` }, c, now);
  assert.equal((await checkLimits({ ip: "x" }, c, now)).reason, "site");
  now = NOON + 86_400_000;
  assert.deepEqual(await checkLimits({ ip: "x" }, c, now), { ok: true });
});

test("sends without a recipient skip the recipient limit", async () => {
  const c = memoryCounter(() => NOON);
  assert.deepEqual(await checkLimits({ ip: "a" }, c, NOON), { ok: true });
});

test("a failing counter makes checkLimits reject", async () => {
  const broken = async () => { throw new Error("db down"); };
  await assert.rejects(checkLimits({ ip: "a" }, broken, NOON), /db down/);
});

test("hashId is keyed, normalised and hides the raw value", () => {
  const h = hashId("s", "1.2.3.4");
  assert.equal(h, hashId("s", "1.2.3.4"));
  assert.notEqual(h, hashId("t", "1.2.3.4"));
  assert.ok(!h.includes("1.2.3.4"));
  assert.match(h, /^[0-9a-f]{64}$/);
  assert.equal(hashId("s", " A@B.co "), hashId("s", "a@b.co"));
});

test("withFallback uses the backup counter when the main store fails", async () => {
  const { withFallback } = await import("../lib/rate-limit.ts");
  const warnings = [];
  const broken = async () => { throw new Error("db down"); };
  const c = withFallback(broken, memoryCounter(() => NOON), (m) => warnings.push(m));
  assert.equal(await c("k", 60), 1);
  assert.equal(await c("k", 60), 2);
  assert.equal(warnings.length, 2);
  assert.match(warnings[0], /db down/);
  const healthy = withFallback(async () => 7, memoryCounter(() => NOON), (m) => warnings.push(m));
  assert.equal(await healthy("k", 60), 7);
  assert.equal(warnings.length, 2);
});

test("keyedCounter hides every counter name behind the secret", async () => {
  const { keyedCounter } = await import("../lib/rate-limit.ts");
  const seen = [];
  const inner = async (key, ttl) => { seen.push([key, ttl]); return 1; };
  const c = keyedCounter("s", inner);
  await c("siteday:all:20808", 86400);
  assert.match(seen[0][0], /^[0-9a-f]{64}$/);
  assert.ok(!seen[0][0].includes("siteday"));
  assert.equal(seen[0][1], 86400);
  assert.equal(seen[0][0], hashId("s", "siteday:all:20808"));
});

test("F2: limitResponse — visitor and recipient are 429, the site cap is 503 busy", async () => {
  const { limitResponse } = await import("../lib/rate-limit.ts");
  assert.deepEqual(limitResponse({ ok: false, reason: "visitor", retryAfterSec: 5 }), { status: 429, error: "rate_limited" });
  assert.deepEqual(limitResponse({ ok: false, reason: "recipient", retryAfterSec: 5 }), { status: 429, error: "rate_limited" });
  assert.deepEqual(limitResponse({ ok: false, reason: "site", retryAfterSec: 5 }), { status: 503, error: "busy" });
});

test("F4: withFallback skips the main store for a cooldown after a failure", async () => {
  const { withFallback } = await import("../lib/rate-limit.ts");
  let now = 0;
  let calls = 0;
  const slow = async () => { calls++; throw new Error("timeout"); };
  const c = withFallback(slow, memoryCounter(() => now), () => {}, { cooldownMs: 60_000, now: () => now });
  assert.equal(await c("k", 600), 1);
  assert.equal(await c("k", 600), 2);
  assert.equal(calls, 1);
  now = 61_000;
  await c("k", 600);
  assert.equal(calls, 2);
});
