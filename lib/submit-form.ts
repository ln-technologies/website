type SubmissionResult = "accepted" | "emailed";

/** Thrown when the site's API refuses or fails a submission; `status` is the HTTP code. */
export class SubmitError extends Error {
  readonly status: number;
  /** The API's `error` field, e.g. "busy" or a validation sentence. */
  readonly serverError?: string;
  constructor(status: number, serverError?: string) {
    super(`Submission failed (${status})`);
    this.name = "SubmitError";
    this.status = status;
    this.serverError = serverError;
  }
}

// Both forms post only to our own API; the server sends any email through Resend.
export async function submitForm(
  path: "/api/contact" | "/api/faqs",
  fields: Record<string, string>,
): Promise<SubmissionResult> {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(fields),
    signal: AbortSignal.timeout(20000),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.ok !== true) {
    throw new SubmitError(response.status, typeof result?.error === "string" ? result.error : undefined);
  }
  return result.emailed === true ? "emailed" : "accepted";
}
