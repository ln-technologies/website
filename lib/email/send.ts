// Sends the site's emails through Resend. Kept free of `server-only` so it can
// be unit-tested; app code must import it via send.server.ts.
import { Resend } from "resend";
import { renderConfirmationEmail, renderFaqEmail, renderOwnerEmail, type Inquiry, type RenderedEmail } from "./templates.ts";

export type SendOutcome = "sent" | "quota" | "failed";
type MailClient = Pick<Resend, "emails">;

const FROM = "LN Technologies <website@larpn.dev>";
const PUBLIC_INBOX = "info@larpn.dev";
const QUOTA_ERRORS = new Set(["daily_quota_exceeded", "monthly_quota_exceeded", "rate_limit_exceeded"]);

const env = (name: string) => process.env[name]?.trim() || "";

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
): Promise<SendOutcome> {
  try {
    const { data, error } = await client.emails.send({ from: FROM, to, replyTo, ...email });
    if (!error && data?.id) return "sent";
    console.error(`Resend rejected ${label}:`, error?.name ?? "missing_message_id", error?.message ?? "");
    return classifyResendError(error?.name);
  } catch (err) {
    console.error(`Resend request for ${label} failed:`, err instanceof Error ? err.message : "unknown error");
    return "failed";
  }
}

const defaultClient = (): MailClient => new Resend(env("RESEND_API_KEY"));

/** Owner copy first; the visitor's confirmation only after it succeeds. */
export async function sendInquiry(i: Inquiry, client: MailClient = defaultClient()): Promise<SendOutcome> {
  const owner = await deliver(client, env("CONTACT_INBOX"), renderOwnerEmail(i), i.email, "owner inquiry");
  if (owner !== "sent") return owner;
  const confirm = await deliver(client, i.email, renderConfirmationEmail(i.name), PUBLIC_INBOX, "confirmation")
    .catch(() => "failed" as const);
  if (confirm !== "sent") console.warn("Confirmation email not sent; owner copy was delivered.");
  return "sent";
}

export async function sendFaqForReview(
  q: { question: string; submittedBy: string },
  client: MailClient = defaultClient(),
): Promise<SendOutcome> {
  return deliver(client, env("CONTACT_INBOX"), renderFaqEmail(q), undefined, "FAQ review");
}
