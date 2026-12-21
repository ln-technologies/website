type SubmissionResult = "accepted" | "emailed";

// The site validates both forms and stores FAQ questions when possible.
// An email handoff is not a successful submission until Web3Forms confirms it.
export async function submitForm(
  path: "/api/contact" | "/api/faqs",
  fields: Record<string, string>,
): Promise<SubmissionResult> {
  const headers = { "Content-Type": "application/json", Accept: "application/json" };
  const response = await fetch(path, {
    method: "POST",
    headers,
    body: JSON.stringify(fields),
    signal: AbortSignal.timeout(12000),
  });
  const result = await response.json();
  if (!response.ok) throw new Error("Submission rejected");
  if (result?.ok === true) return "accepted";
  if (!result?.web3forms?.access_key) throw new Error("No delivery method");

  const delivery = await fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers,
    body: JSON.stringify(result.web3forms),
    signal: AbortSignal.timeout(15000),
  });
  if (!delivery.ok || (await delivery.json())?.success !== true) {
    throw new Error("Delivery not confirmed");
  }
  return "emailed";
}
