import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { sendInquiry, sendFaqForReview, classifyResendError, emailConfigured } from "../lib/email/send.ts";

const inquiry = { name: "Ana", email: "ana@example.com", budget: "a free demo", note: "Hi" };

// Records each send and replays the scripted results in order.
function fakeClient(...results) {
  const calls = [];
  return {
    calls,
    emails: {
      send: async (payload) => {
        calls.push(payload);
        const r = results.shift();
        if (r instanceof Error) throw r;
        return r;
      },
    },
  };
}
const ok = { data: { id: "msg_1" }, error: null };

beforeEach(() => {
  process.env.CONTACT_INBOX = "owner@example.com";
  process.env.RESEND_API_KEY = "re_test";
});

test("owner copy goes first, then the confirmation to the visitor", async () => {
  const c = fakeClient(ok, ok);
  assert.equal(await sendInquiry(inquiry, c), "sent");
  assert.equal(c.calls.length, 2);
  assert.equal(c.calls[0].to, "owner@example.com");
  assert.equal(c.calls[0].replyTo, "ana@example.com");
  assert.equal(c.calls[0].from, "LN Technologies <website@larpn.dev>");
  assert.equal(c.calls[1].to, "ana@example.com");
  assert.equal(c.calls[1].replyTo, "info@larpn.dev");
  assert.ok(!c.calls[1].text.includes("Hi\n") && !c.calls[1].html.includes("a free demo"));
});

test("a failed confirmation still counts as sent", async (t) => {
  t.mock.method(console, "warn", () => {});
  const c = fakeClient(ok, { data: null, error: { name: "validation_error", message: "bad" } });
  assert.equal(await sendInquiry(inquiry, c), "sent");
  assert.equal(console.warn.mock.callCount(), 1);
});

test("a quota error on the owner copy stops and reports quota", async (t) => {
  t.mock.method(console, "error", () => {});
  const c = fakeClient({ data: null, error: { name: "daily_quota_exceeded", message: "quota" } });
  assert.equal(await sendInquiry(inquiry, c), "quota");
  assert.equal(c.calls.length, 1);
});

test("a thrown owner send reports failed", async (t) => {
  t.mock.method(console, "error", () => {});
  const c = fakeClient(new Error("network down"));
  assert.equal(await sendInquiry(inquiry, c), "failed");
  assert.equal(c.calls.length, 1);
});

test("a missing message id counts as failed", async (t) => {
  t.mock.method(console, "error", () => {});
  const c = fakeClient({ data: null, error: null });
  assert.equal(await sendInquiry(inquiry, c), "failed");
});

test("classifyResendError sorts quota codes from the rest", () => {
  for (const n of ["daily_quota_exceeded", "monthly_quota_exceeded", "rate_limit_exceeded"]) {
    assert.equal(classifyResendError(n), "quota");
  }
  for (const n of ["validation_error", "restricted_api_key", undefined]) {
    assert.equal(classifyResendError(n), "failed");
  }
});

test("faq email goes to the owner only", async () => {
  const c = fakeClient(ok);
  assert.equal(await sendFaqForReview({ question: "How long?", submittedBy: "Sam" }, c), "sent");
  assert.equal(c.calls.length, 1);
  assert.equal(c.calls[0].to, "owner@example.com");
  assert.equal(c.calls[0].subject, "FAQ for review — LN Technologies");
});

test("emailConfigured needs both the key and the inbox", () => {
  assert.equal(emailConfigured(), true);
  delete process.env.CONTACT_INBOX;
  assert.equal(emailConfigured(), false);
  process.env.CONTACT_INBOX = "owner@example.com";
  process.env.RESEND_API_KEY = "  ";
  assert.equal(emailConfigured(), false);
});
