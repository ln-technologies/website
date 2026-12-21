// Sends the site's emails through Resend. Kept free of `server-only` so it can
// be unit-tested; app code must import it via send.server.ts.
import { resolveMx as dnsResolveMx } from "node:dns/promises";
import { Resend } from "resend";
import { renderConfirmationEmail, renderFaqEmail, renderOwnerEmail, type Inquiry, type RenderedEmail } from "./templates.ts";

export type SendOutcome = "sent" | "quota" | "failed";
type MailClient = Pick<Resend, "emails">;
type MxLookup = (domain: string) => Promise<Array<{ exchange: string; priority: number }>>;
export type InquiryOptions = { resolveMx?: MxLookup; idempotencyKey?: string };

const FROM = "LN Technologies <website@larpn.dev>";
const PUBLIC_INBOX = "info@larpn.dev";
const QUOTA_ERRORS = new Set(["daily_quota_exceeded", "monthly_quota_exceeded", "rate_limit_exceeded"]);
const MX_TIMEOUT_MS = 1500;

const env = (name: string) => process.env[name]?.trim() || "";
// Logs may never contain email addresses (privacy constraint).
const redact = (s: string) => s.replace(/[^\s<>"'(),;:]+@[^\s<>"'(),;:]+/g, "[email]");

export function emailConfigured(): boolean {
  return Boolean(env("RESEND_API_KEY") && env("CONTACT_INBOX"));
}

export function classifyResendError(name: string | undefined): "quota" | "failed" {
  return name && QUOTA_ERRORS.has(name) ? "quota" : "failed";
}

async function deliver(
  client: MailClient,
  to: string,
  email: RenderedEmail,
  replyTo: string | undefined,
  label: string,
  idempotencyKey?: string,
): Promise<SendOutcome> {
  try {
    const { data, error } = await client.emails.send(
      { from: FROM, to, replyTo, ...email },
      idempotencyKey ? { idempotencyKey } : undefined,
    );
    if (!error && data?.id) return "sent";
    console.error(`Resend rejected ${label}:`, error?.name ?? "missing_message_id", redact(error?.message ?? ""));
    return classifyResendError(error?.name);
  } catch (err) {
    console.error(`Resend request for ${label} failed:`, redact(err instanceof Error ? err.message : "unknown error"));
    return "failed";
  }
}

// Confirmations go to addresses nobody has verified. Skipping domains that
// can't receive mail avoids hard bounces that would hurt larpn.dev's sending.
async function canReceiveMail(email: string, resolveMx: MxLookup): Promise<boolean> {
  const domain = email.slice(email.lastIndexOf("@") + 1);
  try {
    const records = await Promise.race([
      resolveMx(domain),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error("mx timeout")), MX_TIMEOUT_MS)),
    ]);
    return records.some((r) => r.exchange && r.exchange !== ".");
  } catch {
    return false;
  }
}

const defaultClient = (): MailClient => new Resend(env("RESEND_API_KEY"));

/** Owner copy first; the visitor's confirmation only after it succeeds and only
 *  if their domain accepts mail. A repeated idempotencyKey never re-sends. */
export async function sendInquiry(
  i: Inquiry,
  client: MailClient = defaultClient(),
  opts: InquiryOptions = {},
): Promise<SendOutcome> {
  const { resolveMx = dnsResolveMx, idempotencyKey } = opts;
  const key = (suffix: string) => (idempotencyKey ? `${idempotencyKey}:${suffix}` : undefined);
  const owner = await deliver(client, env("CONTACT_INBOX"), renderOwnerEmail(i), i.email, "owner inquiry", key("owner"));
  if (owner !== "sent") return owner;
  if (!(await canReceiveMail(i.email, resolveMx))) {
    console.warn("Confirmation skipped: visitor's domain has no mail server.");
    return "sent";
  }
  const confirm = await deliver(client, i.email, renderConfirmationEmail(i.name), PUBLIC_INBOX, "confirmation", key("confirm"));
  if (confirm !== "sent") console.warn("Confirmation email not sent; owner copy was delivered.");
  return "sent";
}

export async function sendFaqForReview(
  q: { question: string; submittedBy: string },
  client: MailClient = defaultClient(),
): Promise<SendOutcome> {
  return deliver(client, env("CONTACT_INBOX"), renderFaqEmail(q), undefined, "FAQ review");
}
