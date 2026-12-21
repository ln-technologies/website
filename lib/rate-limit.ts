// Fixed-window rate limits for the site's email forms. Pure logic: the
// counter store is passed in, so tests use memory and production uses
// Supabase (see rate-limit.server.ts). Daily windows line up with UTC days,
// the same days Resend counts its free quota in.
import { createHmac } from "node:crypto";

export const LIMITS = {
  ipBurst: { max: 3, windowSec: 600 },
  ipDaily: { max: 10, windowSec: 86400 },
  recipientDaily: { max: 2, windowSec: 86400 },
  siteDaily: { max: 40, windowSec: 86400 },
} as const;

/** Adds one to `key` (which expires after `ttlSec`) and returns the new count. */
export type Counter = (key: string, ttlSec: number) => Promise<number>;

export type LimitResult =
  | { ok: true }
  | { ok: false; reason: "visitor" | "recipient" | "site"; retryAfterSec: number };

type Rule = { scope: string; id: string; max: number; windowSec: number; reason: "visitor" | "recipient" | "site" };

export async function checkLimits(
  ids: { ip: string; recipient?: string },
  counter: Counter,
  nowMs: number,
): Promise<LimitResult> {
  const rules: Rule[] = [
    { scope: "ip10m", id: ids.ip, ...LIMITS.ipBurst, reason: "visitor" },
    { scope: "ipday", id: ids.ip, ...LIMITS.ipDaily, reason: "visitor" },
    ...(ids.recipient
      ? [{ scope: "rcptday", id: ids.recipient, ...LIMITS.recipientDaily, reason: "recipient" as const }]
      : []),
    { scope: "siteday", id: "all", ...LIMITS.siteDaily, reason: "site" },
  ];
  const nowSec = Math.floor(nowMs / 1000);
  for (const rule of rules) {
    const bucket = Math.floor(nowSec / rule.windowSec);
    const count = await counter(`${rule.scope}:${rule.id}:${bucket}`, rule.windowSec);
    if (count > rule.max) {
      return { ok: false, reason: rule.reason, retryAfterSec: rule.windowSec - (nowSec % rule.windowSec) };
    }
  }
  return { ok: true };
}

/** In-process counter: the fallback when the shared store is unreachable. */
export function memoryCounter(now: () => number = Date.now): Counter {
  const hits = new Map<string, { count: number; expiresAt: number }>();
  return async (key, ttlSec) => {
    const t = now();
    if (hits.size > 5000) {
      for (const [k, v] of hits) if (v.expiresAt <= t) hits.delete(k);
    }
    const cur = hits.get(key);
    const next = cur && cur.expiresAt > t ? { ...cur, count: cur.count + 1 } : { count: 1, expiresAt: t + ttlSec * 1000 };
    hits.set(key, next);
    return next.count;
  };
}

/** Tries `primary`; if it throws, warns and counts with `backup` instead.
 *  After a failure, skips `primary` for `cooldownMs` so one slow store
 *  doesn't add a timeout to every check in a request. */
export function withFallback(
  primary: Counter,
  backup: Counter,
  warn: (msg: string) => void = (m) => console.warn(m),
  opts: { cooldownMs?: number; now?: () => number } = {},
): Counter {
  const { cooldownMs = 0, now = Date.now } = opts;
  let skipUntil = 0;
  return async (key, ttlSec) => {
    if (now() < skipUntil) return backup(key, ttlSec);
    try {
      return await primary(key, ttlSec);
    } catch (err) {
      skipUntil = now() + cooldownMs;
      warn(`rate-limit: using memory fallback (${err instanceof Error ? err.message : "unknown error"})`);
      return backup(key, ttlSec);
    }
  };
}

/** Stores every counter under an HMAC of its name, so nobody without the
 *  secret can guess a key (e.g. the site-wide one) and pre-fill it. */
export function keyedCounter(secret: string, inner: Counter): Counter {
  return (key, ttlSec) => inner(hashId(secret, key), ttlSec);
}

/** Keyed one-way hash, so IPs and email addresses are never stored as-is. */
export function hashId(secret: string, value: string): string {
  return createHmac("sha256", secret).update(value.trim().toLowerCase()).digest("hex");
}

/** What the API answers when a limit trips. The site-wide cap is not the
 *  visitor's fault, so it reads as "busy", not "you sent too many". */
export function limitResponse(limit: Exclude<LimitResult, { ok: true }>): { status: 429 | 503; error: "rate_limited" | "busy" } {
  return limit.reason === "site" ? { status: 503, error: "busy" } : { status: 429, error: "rate_limited" };
}
