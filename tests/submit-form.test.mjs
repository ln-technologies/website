import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { submitForm, SubmitError } from "../lib/submit-form.ts";

const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; });

function stubFetch(status, body) {
  const urls = [];
  globalThis.fetch = async (url) => {
    urls.push(String(url));
    return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
  };
  return urls;
}

test("an emailed FAQ reports emailed", async () => {
  const urls = stubFetch(200, { ok: true, emailed: true });
  assert.equal(await submitForm("/api/faqs", { question: "q" }), "emailed");
  assert.deepEqual(urls, ["/api/faqs"]);
});

test("a stored submission reports accepted", async () => {
  const urls = stubFetch(200, { ok: true });
  assert.equal(await submitForm("/api/contact", { name: "Ana" }), "accepted");
  assert.equal(urls.length, 1);
});

test("a rate-limited submission throws SubmitError with status 429", async () => {
  stubFetch(429, { error: "rate_limited" });
  await assert.rejects(submitForm("/api/contact", {}), (err) => err instanceof SubmitError && err.status === 429);
});

test("an ok response without ok:true is not treated as success", async () => {
  stubFetch(200, { web3forms: { access_key: "x" } });
  await assert.rejects(submitForm("/api/contact", {}), SubmitError);
});

test("the browser never calls a third-party email service", async () => {
  const urls = stubFetch(200, { ok: true });
  await submitForm("/api/contact", {});
  assert.ok(urls.every((u) => u.startsWith("/api/")));
});

test("F2: SubmitError carries the server's error text", async () => {
  stubFetch(400, { error: "A valid email is required." });
  await assert.rejects(submitForm("/api/contact", {}), (err) => err.status === 400 && err.serverError === "A valid email is required.");
});
