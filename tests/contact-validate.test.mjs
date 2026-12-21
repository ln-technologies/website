import { test } from "node:test";
import assert from "node:assert/strict";
import { validateContact, isAllowedOrigin, MAX_BODY_BYTES } from "../lib/contact-validate.ts";
import { BUDGETS } from "../lib/contact-options.ts";

const good = { name: "Ana María", email: "ana@example.com", budget: "a free demo", note: "Hi" };

test("a valid inquiry passes and is cleaned", () => {
  const r = validateContact({ ...good, name: "  Ana María  " });
  assert.equal(r.ok, true);
  assert.deepEqual(r.data, { ...good, name: "Ana María" });
});

test("the budget list is the one the form shows", () => {
  assert.deepEqual([...BUDGETS], [
    "a free demo",
    "a low budget build",
    "a solid budget build",
    "a high budget build",
    "a custom arrangement",
  ]);
});

for (const [label, body] of [
  ["a budget not on the list", { ...good, budget: "a million dollars" }],
  ["an email at our own domain", { ...good, email: "x@larpn.dev" }],
  ["an email at a subdomain of ours", { ...good, email: "x@mail.larpn.dev" }],
  ["an email longer than 254 characters", { ...good, email: `${"a".repeat(245)}@example.com` }],
  ["a malformed email", { ...good, email: "not-an-email" }],
  ["a name with a line break", { ...good, name: "Ana\nBcc: x@y.z" }],
  ["a one-letter name", { ...good, name: "A" }],
  ["a missing budget", { ...good, budget: undefined }],
  ["a non-object body", "hello"],
  ["an array body", [good]],
  ["a null body", null],
]) {
  test(`rejects ${label} with 400`, () => {
    const r = validateContact(body);
    assert.equal(r.ok, false);
    assert.equal(r.status, 400);
    assert.ok(r.error.length > 0);
  });
}

test("notes are capped at 2000 characters", () => {
  const r = validateContact({ ...good, note: "x".repeat(5000) });
  assert.equal(r.ok, true);
  assert.equal(r.data.note.length, 2000);
});

test("only same-site origins are allowed", () => {
  assert.equal(isAllowedOrigin("https://larpn.dev", "https://larpn.dev/api/contact"), true);
  assert.equal(isAllowedOrigin("http://localhost:3000", "http://localhost:3000/api/contact"), true);
  assert.equal(isAllowedOrigin("https://evil.com", "https://larpn.dev/api/contact"), false);
  assert.equal(isAllowedOrigin("https://larpn.dev.evil.com", "https://larpn.dev/api/contact"), false);
  assert.equal(isAllowedOrigin(null, "https://larpn.dev/api/contact"), false);
  assert.equal(isAllowedOrigin("null", "https://larpn.dev/api/contact"), false);
});

test("body cap is 10 KB", () => {
  assert.equal(MAX_BODY_BYTES, 10_000);
});

for (const email of [
  "<x@larpn.dev>",
  "x@larpn.dev.",
  "X@LARPN.DEV",
  "a@b.co>",
  "\"a\"@b.co",
  "a@b.co,c@d.co",
  "a@b.co;c@d.co",
  "a(b)@c.co",
  "a@-",
  "a@b.c",
]) {
  test(`rejects the tricky address ${JSON.stringify(email)}`, () => {
    assert.equal(validateContact({ ...good, email }).ok, false);
  });
}

test("ordinary addresses still pass", () => {
  for (const email of ["first.last+tag@sub.example.co.uk", "o'neil@example.com".replace("'", ""), "a_b-c@xn--mnchen-3ya.de"]) {
    assert.equal(validateContact({ ...good, email }).ok, true, email);
  }
});

test("F1: mailboxKey folds aliases of one inbox together", async () => {
  const { mailboxKey } = await import("../lib/contact-validate.ts");
  const k = mailboxKey("victim@gmail.com");
  for (const a of ["Victim+1@gmail.com", "victim+2@gmail.com", "v.ictim@gmail.com", "vic.tim+x@googlemail.com", " VICTIM@GMAIL.COM "]) {
    assert.equal(mailboxKey(a), k, a);
  }
  assert.equal(mailboxKey("First.Last+x@Example.com"), "first.last@example.com");
  assert.notEqual(mailboxKey("a@example.com"), mailboxKey("b@example.com"));
});
