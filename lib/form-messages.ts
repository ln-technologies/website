// Turns a failed form submission into the sentence shown under the form.
import { SubmitError } from "./submit-form.ts";

export const RATE_LIMITED_MESSAGE =
  "You’ve sent a few messages already. Please try again later, or email info@larpn.dev.";
export const BUSY_MESSAGE =
  "We’re getting a lot of messages today. Please email us directly at info@larpn.dev.";

export function formErrorMessage(err: unknown, fallback: string): string {
  if (!(err instanceof SubmitError)) return fallback;
  if (err.status === 429) return RATE_LIMITED_MESSAGE;
  if (err.status === 503 && err.serverError === "busy") return BUSY_MESSAGE;
  // 400s carry our own validation sentences ("A valid email is required.").
  if (err.status === 400 && err.serverError && err.serverError.length <= 120) return err.serverError;
  return fallback;
}
