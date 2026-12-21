import { test } from "node:test";
import assert from "node:assert/strict";
import { formErrorMessage } from "../lib/form-messages.ts";
import { SubmitError } from "../lib/submit-form.ts";

const FB = "fallback text";

test("F2: too many sends from one visitor", () => {
  assert.match(formErrorMessage(new SubmitError(429, "rate_limited"), FB), /sent a few messages/);
});
test("F2: site busy points to the inbox", () => {
  const m = formErrorMessage(new SubmitError(503, "busy"), FB);
  assert.match(m, /a lot of messages today/);
  assert.match(m, /info@larpn\.dev/);
});
test("F2: a rejected field shows the server's reason", () => {
  assert.equal(formErrorMessage(new SubmitError(400, "A valid email is required."), FB), "A valid email is required.");
});
test("F2: anything else falls back", () => {
  assert.equal(formErrorMessage(new SubmitError(502, "failed"), FB), FB);
  assert.equal(formErrorMessage(new SubmitError(400), FB), FB);
  assert.equal(formErrorMessage(new Error("offline"), FB), FB);
  assert.equal(formErrorMessage(new SubmitError(400, "x".repeat(500)), FB), FB);
});
