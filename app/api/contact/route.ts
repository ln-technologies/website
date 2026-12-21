import { NextResponse } from "next/server";
import { Resend } from "resend";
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

  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json({ error: "Email delivery is unavailable." }, { status: 503 });
  }

  try {
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from: "LN Technologies Contact <website@larpn.dev>",
      to: "info@larpn.dev",
      replyTo: email,
      subject: `LN Technologies inquiry from ${name}`,
      text: [
        `Name: ${name}`,
        `Email: ${email}`,
        `Budget: ${budget}`,
        "",
        "Notes:",
        note || "(none)",
      ].join("\n"),
    });

    if (!error && data?.id) {
      return NextResponse.json({ ok: true });
    }
    console.error("Contact email rejected by Resend", error?.name ?? "missing_message_id");
  } catch {
    console.error("Contact email request to Resend failed");
  }

  return NextResponse.json({ error: "Email delivery failed." }, { status: 502 });
}
