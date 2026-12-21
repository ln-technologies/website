import { NextResponse } from "next/server";
import { getSupabaseServer, type FaqQuestion } from "@/lib/supabase.server";
import { sanitizeUserText } from "@/lib/sanitize";
import { isAllowedOrigin } from "@/lib/contact-validate";
import { checkLimits, hashId, limitResponse } from "@/lib/rate-limit";
import { clientIp, getCounter, rateLimitSecret } from "@/lib/rate-limit.server";
import { emailConfigured, sendFaqForReview } from "@/lib/email/send.server";
import type { PublicFaq } from "@/lib/faqs";

// Route Handler runs on the server. The browser never talks to Supabase
// directly — it only sees this endpoint.

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function toPublic(row: FaqQuestion): PublicFaq {
  return {
    id: row.id,
    question: row.question,
    answer: row.answer,
    like_count: row.like_count,
    submitted_by: row.submitted_by,
    created_at: row.created_at,
  };
}

export async function GET() {
  const sb = getSupabaseServer();
  if (!sb) {
    return NextResponse.json(
      { error: "Supabase not configured." },
      { status: 503 },
    );
  }
  const { data, error } = await sb
    .from("faq_questions")
    .select("*")
    .eq("status", "approved")
    .order("like_count", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(200)
    .abortSignal(AbortSignal.timeout(6000));
  if (error) {
    return NextResponse.json({ error: "Community questions are unavailable." }, { status: 503 });
  }
  const items = (data ?? []).map((r) => toPublic(r as FaqQuestion));
  return NextResponse.json({ items });
}

type SubmitBody = {
  question?: unknown;
  submitted_by?: unknown;
  honeypot?: unknown;
  delivery?: unknown;
};

export async function POST(req: Request) {
  let body: SubmitBody;
  try {
    body = (await req.json()) ?? {};
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  // Honeypot — bots fill any field they see. Return success without writing
  // so they don't learn the field is a tripwire.
  if (typeof body.honeypot === "string" && body.honeypot.length > 0) {
    return NextResponse.json({ ok: true });
  }

  const rawQuestion = typeof body.question === "string" ? body.question : "";
  const rawName = typeof body.submitted_by === "string" ? body.submitted_by : "";
  const cleanQuestion = sanitizeUserText(rawQuestion, 400);
  const cleanName = sanitizeUserText(rawName, 60);
  if (cleanQuestion.length < 8) {
    return NextResponse.json(
      { error: "Question must be at least 8 characters." },
      { status: 400 },
    );
  }

  // When the feed is offline, visitors can explicitly email a moderator.
  // Never silently retry an uncertain database write through another channel.
  if (body.delivery === "email") {
    return emailForReview(req, cleanQuestion, cleanName || "Anonymous");
  }

  const sb = getSupabaseServer();
  if (!sb) {
    return NextResponse.json({ error: "Moderation queue unavailable." }, { status: 503 });
  }
  const { error } = await sb.from("faq_questions").insert({
    question: cleanQuestion,
    submitted_by: cleanName || null,
    status: "pending",
    category: "user-submitted",
  }).abortSignal(AbortSignal.timeout(7000));
  if (error) {
    return NextResponse.json({ error: "Moderation queue unavailable." }, { status: 503 });
  }
  return NextResponse.json({ ok: true });
}

// Same protections as the contact form: same-site only, shared daily limits,
// and the email itself goes out through Resend to the owner inbox.
async function emailForReview(req: Request, question: string, submittedBy: string) {
  const noStore = { "Cache-Control": "no-store" };
  if (!isAllowedOrigin(req.headers.get("origin"), req.url)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403, headers: noStore });
  }
  const secret = rateLimitSecret();
  if (!emailConfigured() || !secret) {
    console.error("FAQ email is not configured (RESEND_API_KEY, CONTACT_INBOX, RATE_LIMIT_SECRET).");
    return NextResponse.json({ error: "failed" }, { status: 503, headers: noStore });
  }
  const limit = await checkLimits({ ip: hashId(secret, clientIp(req)) }, getCounter(secret), Date.now());
  if (!limit.ok) {
    const { status, error } = limitResponse(limit);
    return NextResponse.json(
      { error },
      { status, headers: { ...noStore, "Retry-After": String(limit.retryAfterSec) } },
    );
  }
  const outcome = await sendFaqForReview({ question, submittedBy });
  if (outcome === "sent") return NextResponse.json({ ok: true, emailed: true }, { headers: noStore });
  return NextResponse.json(
    { error: outcome === "quota" ? "busy" : "failed" },
    { status: outcome === "quota" ? 503 : 502, headers: noStore },
  );
}
