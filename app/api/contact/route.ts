import { NextResponse } from "next/server";
import { prepareEmail } from "@/lib/form-delivery.server";
import { sanitizeUserText } from "@/lib/sanitize";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ContactBody = {
  name?: unknown;
  email?: unknown;
  budget?: unknown;
  note?: unknown;
  honeypot?: unknown;
};

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function POST(req: Request) {
  let body: ContactBody;
  try {
    body = (await req.json()) ?? {};
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  if (typeof body.honeypot === "string" && body.honeypot.length > 0) {
    // Silent accept so bots stop retrying.
    return NextResponse.json({ ok: true });
  }

  const rawName = typeof body.name === "string" ? body.name : "";
  const rawEmail = typeof body.email === "string" ? body.email : "";
  const rawBudget = typeof body.budget === "string" ? body.budget : "";
  const rawNote = typeof body.note === "string" ? body.note : "";

  const name = sanitizeUserText(rawName, 120);
  const email = sanitizeUserText(rawEmail, 120);
  const budget = sanitizeUserText(rawBudget, 120);
  const note = sanitizeUserText(rawNote, 2000);

  if (name.length < 2 || /[\r\n]/.test(name)) {
    return NextResponse.json({ error: "Name is required." }, { status: 400 });
  }
  if (!email || !isValidEmail(email)) {
    return NextResponse.json(
      { error: "A valid email is required." },
      { status: 400 },
    );
  }
  if (!budget) {
    return NextResponse.json(
      { error: "Budget tier is required." },
      { status: 400 },
    );
  }

  return prepareEmail({
    from_name: "LN Technologies Contact",
    subject: `LN Technologies inquiry from ${name}`,
    replyto: email,
    name,
    email,
    budget,
    notes: note || "(none)",
  });
}
