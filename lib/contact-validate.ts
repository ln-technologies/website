// Server-side checks for the contact form. Pure, so it is unit-tested.
import { sanitizeUserText } from "./sanitize.ts";
import { BUDGETS } from "./contact-options.ts";
import type { Inquiry } from "./email/templates.ts";

export const MAX_BODY_BYTES = 10_000;

type Invalid = { ok: false; status: 400; error: string };
const invalid = (error: string): Invalid => ({ ok: false, status: 400, error });

// A bare address only: no display names, brackets, quotes, comments, lists or
// trailing dots, so what we check is exactly what Resend will deliver to.
const EMAIL_RE = /^[A-Za-z0-9._%+-]+@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;

// Mail to our own domain would loop back into the inbox, and nobody outside
// should be able to make the site email itself.
function isOwnDomain(email: string): boolean {
  const domain = email.slice(email.lastIndexOf("@") + 1).toLowerCase();
  return domain === "larpn.dev" || domain.endsWith(".larpn.dev");
}

export function validateContact(body: unknown): { ok: true; data: Inquiry } | Invalid {
  if (!body || typeof body !== "object" || Array.isArray(body)) return invalid("Invalid request.");
  const b = body as Record<string, unknown>;
  const str = (v: unknown) => (typeof v === "string" ? v : "");

  const name = sanitizeUserText(str(b.name), 120);
  if (name.length < 2 || /[\r\n]/.test(name)) return invalid("Name is required.");

  const rawEmail = str(b.email);
  if (rawEmail.length > 254) return invalid("A valid email is required.");
  const email = sanitizeUserText(rawEmail, 254);
  if (!EMAIL_RE.test(email) || isOwnDomain(email)) return invalid("A valid email is required.");

  const budget = sanitizeUserText(str(b.budget), 120);
  if (!(BUDGETS as readonly string[]).includes(budget)) return invalid("Budget tier is required.");

  const note = sanitizeUserText(str(b.note), 2000);
  return { ok: true, data: { name, email, budget, note } };
}

// Browsers always send Origin on a cross-site POST. Compare hosts only, so a
// proxy that reports http internally doesn't block real https visitors.
export function isAllowedOrigin(origin: string | null, requestUrl: string): boolean {
  if (!origin || !URL.canParse(origin) || !URL.canParse(requestUrl)) return false;
  return new URL(origin).host === new URL(requestUrl).host;
}

// One key per real inbox, for the per-address limit only (we still send to the
// address as typed): drop "+tag", and for Gmail drop dots and fold googlemail.
export function mailboxKey(email: string): string {
  const clean = email.trim().toLowerCase();
  const at = clean.lastIndexOf("@");
  let local = clean.slice(0, at).split("+")[0];
  let domain = clean.slice(at + 1);
  if (domain === "googlemail.com") domain = "gmail.com";
  if (domain === "gmail.com") local = local.replace(/\./g, "");
  return `${local}@${domain}`;
}
