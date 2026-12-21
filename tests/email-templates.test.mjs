import { test } from "node:test";
import assert from "node:assert/strict";
import {
  escapeHtml,
  safeGreetingName,
  renderOwnerEmail,
  renderConfirmationEmail,
  renderFaqEmail,
} from "../lib/email/templates.ts";

const inquiry = { name: "Ana", email: "ana@example.com", budget: "a free demo", note: "Hello\nthere" };

test("escapeHtml escapes markup and quotes", () => {
  assert.equal(escapeHtml(`<script>"x"&'`), "&lt;script&gt;&quot;x&quot;&amp;&#39;");
});

test("owner email shows hostile input as text, not markup", () => {
  const out = renderOwnerEmail({ name: "<b>Bo</b>", email: "a@b.co", budget: "a free demo", note: "<img src=x>" });
  assert.ok(!out.html.includes("<img src=x>"));
  assert.ok(!out.html.includes("<b>Bo</b>"));
  assert.ok(out.html.includes("&lt;img src=x&gt;"));
});

test("owner text lists every field on its own labeled line", () => {
  const { text } = renderOwnerEmail(inquiry);
  for (const line of ["Name: Ana", "Email: ana@example.com", "Budget: a free demo"]) {
    assert.ok(text.split("\n").includes(line), `missing line: ${line}`);
  }
  assert.ok(text.includes("Hello\nthere"));
});

test("owner subject has no line breaks and caps the name", () => {
  const { subject } = renderOwnerEmail({ ...inquiry, name: "A\r\nBcc: x@y.z" });
  assert.ok(!/[\r\n]/.test(subject));
  const long = renderOwnerEmail({ ...inquiry, name: "N".repeat(200) }).subject;
  assert.ok(long.length <= "New inquiry — ".length + 60);
  assert.ok(long.startsWith("New inquiry — "));
});

test("safeGreetingName keeps a plain first name only", () => {
  assert.equal(safeGreetingName("Ana María"), "Ana");
  assert.equal(safeGreetingName("O'Neil-Smith"), "O'Neil-Smith");
  assert.equal(safeGreetingName("Visit http://spam.io"), null);
  assert.equal(safeGreetingName("spam.io"), null);
  assert.equal(safeGreetingName("x".repeat(40)), null);
  assert.equal(safeGreetingName("   "), null);
});

test("confirmation ignores a hostile name", () => {
  const out = renderConfirmationEmail("Visit http://spam.io");
  for (const body of [out.html, out.text]) {
    assert.ok(body.includes("Hi there"));
    assert.ok(!body.includes("spam.io"));
  }
});

test("confirmation greets a normal name", () => {
  const out = renderConfirmationEmail("Ana María");
  assert.ok(out.text.includes("Hi Ana,"));
  assert.equal(out.subject, "We got your message — LN Technologies");
});

test("every email is branded and has no remote assets", () => {
  const all = [
    renderOwnerEmail(inquiry),
    renderConfirmationEmail("Ana"),
    renderFaqEmail({ question: "How long does a build take?", submittedBy: "Anonymous" }),
  ];
  for (const e of all) {
    assert.ok(e.html.includes("LN Technologies"));
    assert.ok(e.html.toLowerCase().includes("#ff6b1a"));
    assert.ok(!/<img|<link|<script/i.test(e.html));
    assert.ok(!e.html.includes("http://"));
    assert.ok(e.text.trim().length > 0);
    assert.ok(e.subject.length > 0);
  }
});

test("faq email escapes the question and names the subject", () => {
  const out = renderFaqEmail({ question: "<b>Why?</b>", submittedBy: "<i>Sam</i>" });
  assert.equal(out.subject, "FAQ for review — LN Technologies");
  assert.ok(!out.html.includes("<b>Why?</b>"));
  assert.ok(out.html.includes("&lt;b&gt;Why?&lt;/b&gt;"));
  assert.ok(out.text.includes("<b>Why?</b>"));
});
