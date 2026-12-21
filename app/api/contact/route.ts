import { NextResponse } from "next/server";
import { isAllowedOrigin, mailboxKey, MAX_BODY_BYTES, validateContact } from "@/lib/contact-validate";
import { checkLimits, hashId, limitResponse } from "@/lib/rate-limit";
import { clientIp, getCounter, rateLimitSecret } from "@/lib/rate-limit.server";
import { emailConfigured, sendInquiry } from "@/lib/email/send.server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Client-facing errors stay generic (failed / busy / rate_limited); the
// server log carries the real reason.
function reply(body: object, status = 200, headers: Record<string, string> = {}) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

export async function POST(req: Request) {
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) {
    return reply({ error: "too_large" }, 413);
  }
  if (!isAllowedOrigin(req.headers.get("origin"), req.url)) {
    return reply({ error: "forbidden" }, 403);
  }

  const raw = await req.text();
  if (raw.length > MAX_BODY_BYTES) return reply({ error: "too_large" }, 413);
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return reply({ error: "Invalid JSON." }, 400);
  }

  // Honeypot: bots fill every field. Pretend success so they stop retrying.
  const honeypot = (body as { honeypot?: unknown } | null)?.honeypot;
  if (typeof honeypot === "string" && honeypot.length > 0) return reply({ ok: true });

  const valid = validateContact(body);
  if (!valid.ok) return reply({ error: valid.error }, valid.status);

  const secret = rateLimitSecret();
  if (!emailConfigured() || !secret) {
    const missing = ["RESEND_API_KEY", "CONTACT_INBOX", "RATE_LIMIT_SECRET"].filter((k) => !process.env[k]?.trim());
    console.error("Contact form is not configured; missing:", missing.join(", "));
    return reply({ error: "failed" }, 503);
  }

  const limit = await checkLimits(
    { ip: hashId(secret, clientIp(req)), recipient: hashId(secret, mailboxKey(valid.data.email)) },
    getCounter(secret),
    Date.now(),
  );
  if (!limit.ok) {
    const { status, error } = limitResponse(limit);
    return reply({ error }, status, { "Retry-After": String(limit.retryAfterSec) });
  }

  // Same inquiry on the same UTC day → same key, so a resubmit after a slow
  // response never emails the owner twice.
  const day = new Date().toISOString().slice(0, 10);
  const { name, email, budget, note } = valid.data;
  const idempotencyKey = hashId(secret, [day, mailboxKey(email), name, budget, note].join("\n"));
  const outcome = await sendInquiry(valid.data, undefined, { idempotencyKey });
  if (outcome === "sent") return reply({ ok: true });
  if (outcome === "quota") return reply({ error: "busy" }, 503);
  return reply({ error: "failed" }, 502);
}
