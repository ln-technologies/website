// Server-side checks for the contact form. Pure, so it is unit-tested.
import { sanitizeUserText } from "./sanitize.ts";
import { BUDGETS } from "./contact-options.ts";
import type { Inquiry } from "./email/templates.ts";

export const MAX_BODY_BYTES = 10_000;

type Invalid = { ok: false; status: 400; error: string };
const invalid = (error: string): Invalid => ({ ok: false, status: 400, error });

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Mail to our own domain would loop back into the inbox, and nobody outside
// should be able to make the site email itself.
const OWN_DOMAIN_RE = /@(?:[^@]+\.)?larpn\.dev$/i;

export function validateContact(body: unknown): { ok: true; data: Inquiry } | Invalid {
  if (!body || typeof body !== "object" || Array.isArray(body)) return invalid("Invalid request.");
  const b = body as Record<string, unknown>;
  const str = (v: unknown) => (typeof v === "string" ? v : "");

  const name = sanitizeUserText(str(b.name), 120);
  if (name.length < 2 || /[\r\n]/.test(name)) return invalid("Name is required.");

  const rawEmail = str(b.email);
  if (rawEmail.length > 254) return invalid("A valid email is required.");
  const email = sanitizeUserText(rawEmail, 254);
  if (!EMAIL_RE.test(email) || OWN_DOMAIN_RE.test(email)) return invalid("A valid email is required.");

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
