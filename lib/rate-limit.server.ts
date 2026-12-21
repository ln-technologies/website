import "server-only";
import { getSupabaseServer } from "./supabase.server";
import { keyedCounter, memoryCounter, withFallback, type Counter } from "./rate-limit";

// Shared counters live in Supabase (supabase/migrations/20261221_form_rate_limits.sql)
// so every server instance sees the same totals. If Supabase is missing or
// errors, fall back to this instance's memory: weaker, but the form stays up.
// Keys sent to Supabase are HMACs (keyedCounter), so the publishable key alone
// is not enough to find and pre-fill a real counter.
const fallback = memoryCounter();

export function getCounter(secret: string): Counter {
  const sb = getSupabaseServer();
  if (!sb) return fallback;
  return keyedCounter(secret, withFallback(async (key, ttlSec) => {
    const { data, error } = await sb
      .rpc("hit_rate_limit", { p_key: key, p_ttl_seconds: ttlSec })
      .abortSignal(AbortSignal.timeout(1500));
    if (error) throw new Error(error.message);
    if (typeof data !== "number") throw new Error("bad response");
    return data;
  }, fallback, undefined, { cooldownMs: 60_000 }));
}

// Vercel sets x-real-ip / x-forwarded-for itself and overwrites client values.
export function clientIp(req: Request): string {
  const real = req.headers.get("x-real-ip")?.trim();
  if (real) return real;
  const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || "unknown";
}

export function rateLimitSecret(): string | null {
  return process.env.RATE_LIMIT_SECRET?.trim() || null;
}
