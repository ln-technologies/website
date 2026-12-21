# Resend-only contact email — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every site email goes through Resend. The owner gets a branded inquiry email in Gmail, the sender gets a branded confirmation, and abuse is capped by rate limits. Web3Forms and Brevo leftovers are gone.

**Architecture:** Pure, tested modules hold validation (`lib/contact-validate.ts`), templates (`lib/email/templates.ts`) and limit logic (`lib/rate-limit.ts`). Thin server-only wrappers (`lib/email/send.server.ts`, `lib/rate-limit.server.ts`) talk to Resend and to Supabase, which stores the shared rate-limit counters. Both form routes call the same sender and the same limiter. The browser only talks to our own `/api/*` routes.

**Tech Stack:** Next.js 16.2.6 route handlers (read `node_modules/next/dist/docs/01-app` before touching routes), `resend` 6.12.4, `@supabase/supabase-js`, `node --test` on `.mjs` files that import `.ts` directly.

**Spec:** the "Findings & decisions" section below (owner request, 2026-12-21).

## Findings & decisions

**Root cause (reproduced 2026-12-21):** `POST /api/contact` on localhost returns `502 {"error":"Email delivery failed."}`. Calling Resend directly with the key from `.env.local` returns `400 validation_error "API key is invalid"`. The key is wrong or revoked. The route logs only `error.name`, so the reason never surfaced. Production (`larpn.dev`, built from GitHub main `b7ae54b`) runs the same Resend code. Its Vercel project is **not** in the connected Vercel team (that team only has `kaizen`), so its env vars and logs could not be checked.

**Secondary issues:**
- The FAQ "email a moderator" path still uses Web3Forms (`lib/form-delivery.server.ts`, the browser call in `lib/submit-form.ts`, CSP `connect-src`).
- `info@larpn.dev` MX → Resend Receiving. Owner set up a **Resend Inbox** for it on 2026-12-21, so mail to info@ is read and answered at resend.com/inboxes.
- DNS (Vercel, team `omar-hs-projects-cf8ee844`) still holds Brevo records. There are no Zoho or Web3Forms records.
- No rate limiting, no confirmation email, plain-text owner email, budget not checked against the allowed list.

**Owner decisions:**
1. Inquiries go to the owner's **Gmail** (env `CONTACT_INBOX`, never hardcoded), sent through Resend.
2. **Branded LN template**: black `#0a0a0a` card, ember `#ff6b1a` accent, white text. Used for the owner copy, the confirmation and the FAQ email.
3. **Balanced limits** (below).
4. **Remove Brevo** DNS records.

**Resend free plan:** 100 emails/day (resets 00:00 UTC), 3,000/month, 10 API requests/second per team. Received emails count toward the quota. One inquiry = 2 emails (owner + confirmation).

## Global Constraints

- Sender: `LN Technologies <website@larpn.dev>`. Owner copy `replyTo` = the visitor's email. Confirmation `replyTo` = `info@larpn.dev`.
- Limits (UTC-day windows, matching Resend's reset):
  - Each visitor IP: **3 per 10 minutes**, **10 per day**.
  - Each recipient email address: **2 confirmations per day**.
  - Whole site: **40 sends per day**, covering contact + FAQ email (= 80 Resend emails, leaving 20 of the 100 spare).
- Env vars (server-only, never `NEXT_PUBLIC_`): `RESEND_API_KEY`, `CONTACT_INBOX`, `RATE_LIMIT_SECRET`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`. `WEB3FORMS_ACCESS_KEY` is removed everywhere.
- Store IPs and emails only as `HMAC-SHA256(RATE_LIMIT_SECRET, value)` hex. Never store or log raw IPs, emails or message text.
- Client error bodies stay generic: `rate_limited`, `busy`, `failed`. Server logs get Resend `error.name` + `error.message`, never the key.
- `tsconfig.json`: add `"allowImportingTsExtensions": true` (Next already sets `noEmit`), so pure modules import each other as `./x.ts` and `node --test` can load them.
- Confirmation emails contain **no visitor free text**: no note, no budget. They only include the name when `safeGreetingName` accepts it.
- No pushing, deploying, DNS or account changes without the owner's explicit go-ahead.

## Review Focus

1. **Someone enters a stranger's email to spam them with confirmations.** Expect at most 2 confirmations per address per day, and no attacker-written text in them → `recipient` limit test (Task 2) + "confirmation ignores hostile name" test (Task 1).
2. **HTML or script in name/note/budget** reaches the owner's Gmail. Expect it shown as plain text → escaping test (Task 1). Budget outside the allowed list → 400 (Task 3).
3. **Supabase is down or the migration was not applied.** Expect the form to keep working with per-instance memory limits and a logged warning, not a 500 → fallback test (Task 2).
4. **Resend quota is used up (429 `daily_quota_exceeded`).** Expect `503 busy` and a UI message pointing to `info@larpn.dev`, not "Email delivery failed" → `classifyResendError` test (Task 3).
5. **Owner email sends but the confirmation fails.** Expect success for the visitor (the owner has the inquiry) and a logged warning → `sendInquiry` result test with a fake client (Task 3).

---

### Task 1: Branded email templates

**Files:**
- Create: `lib/email/templates.ts`
- Test: `tests/email-templates.test.mjs`

**Interfaces:**
- Produces:
  - `type Inquiry = { name: string; email: string; budget: string; note: string }`
  - `type RenderedEmail = { subject: string; html: string; text: string }`
  - `escapeHtml(s: string): string` (escapes `& < > " '`)
  - `safeGreetingName(name: string): string | null`: first word only, matching `/^\p{L}[\p{L}'-]{0,29}$/u`, else `null`
  - `renderOwnerEmail(i: Inquiry): RenderedEmail`: subject `New inquiry — ${name}`, name with CR/LF removed and cut to 60 chars
  - `renderConfirmationEmail(name: string): RenderedEmail`: subject `We got your message — LN Technologies`
  - `renderFaqEmail(q: { question: string; submittedBy: string }): RenderedEmail`: subject `FAQ for review — LN Technologies`

- [ ] **Step 1: Write failing tests** in `tests/email-templates.test.mjs`:
  - `escapeHtml` turns `<script>"x"&'` into `&lt;script&gt;&quot;x&quot;&amp;&#39;`.
  - `renderOwnerEmail({name:"<b>Bo</b>", email:"a@b.co", budget:"a free demo", note:"<img src=x>"})`: the html contains no `<img src=x>` and no `<b>Bo</b>`, and does contain `&lt;img src=x&gt;`. The text has all four values on separate labeled lines.
  - The owner subject for name `"A\r\nBcc: x@y.z"` contains no `\r` or `\n`.
  - `safeGreetingName("Ana María")` → `"Ana"`. `safeGreetingName("Visit http://spam.io")` → `null`. `safeGreetingName("x".repeat(40))` → `null`.
  - `renderConfirmationEmail("Visit http://spam.io")`: the html and text contain `Hi there` and do not contain `spam.io`.
  - Every rendered html contains `LN Technologies` and `#ff6b1a`, has no `<img` or `<link` and no `http://` (no remote assets or trackers), and each `text` is non-empty.
- [ ] **Step 2: Run** `node --test tests/email-templates.test.mjs`. Expected: FAIL, module not found.
- [ ] **Step 3: Implement `lib/email/templates.ts`.** Email-safe markup: one 600px `<table>`, inline styles only, `#0a0a0a` card on `#000` with `#ff6b1a` top rule and labels, white/70% body text, system font stack, and `white-space:pre-wrap` for the note. Owner email: field table (Name, Email as `mailto:` link, Budget, Notes) plus a "Reply to this email to answer them" footer line. Confirmation: "Hi {name|there}, thanks for reaching out — we've received your message and will reply within 24 hours. — LN Technologies", followed by `info@larpn.dev` in plain text.
- [ ] **Step 4: Run** `npm test`. Expected: all pass.
- [ ] **Step 5: Commit** `feat(email): branded owner, confirmation and FAQ templates`

### Task 2: Rate limiter with a Supabase store

**Files:**
- Create: `lib/rate-limit.ts`, `lib/rate-limit.server.ts`, `supabase/migrations/20261221_form_rate_limits.sql`
- Modify: `tsconfig.json` (add `allowImportingTsExtensions`)
- Test: `tests/rate-limit.test.mjs`

**Interfaces:**
- Produces (in `lib/rate-limit.ts`, pure):
  - `LIMITS = { ipBurst:{max:3,windowSec:600}, ipDaily:{max:10,windowSec:86400}, recipientDaily:{max:2,windowSec:86400}, siteDaily:{max:40,windowSec:86400} } as const`
  - `type Counter = (key: string, ttlSec: number) => Promise<number>`: increments and returns the new count
  - `type LimitResult = { ok: true } | { ok: false; reason: "visitor" | "recipient" | "site"; retryAfterSec: number }`
  - `checkLimits(ids: { ip: string; recipient?: string }, counter: Counter, nowMs: number): Promise<LimitResult>`: keys are `${scope}:${id}:${Math.floor(nowMs/1000/windowSec)}`. Order: ipBurst → ipDaily → recipientDaily (only when `recipient` is given) → siteDaily. Stop at the first count `> max`. `retryAfterSec` = seconds to the end of that window.
  - `memoryCounter(): Counter`: a `Map` with expiry
  - `hashId(secret: string, value: string): string`: HMAC-SHA256 hex via `node:crypto`, value lowercased and trimmed
- Produces (in `lib/rate-limit.server.ts`, `import "server-only"`):
  - `getCounter(): Counter`: calls Supabase RPC `hit_rate_limit(p_key text, p_ttl_seconds int) returns int`. If Supabase is not configured or the RPC errors, uses a module-level `memoryCounter()` and logs `console.warn("rate-limit: using memory fallback", error?.message)`.
  - `clientIp(req: Request): string`: `x-real-ip`, else the first `x-forwarded-for` entry, else `"unknown"`

- [ ] **Step 1: Write failing tests** with `memoryCounter()` and a fixed `nowMs`:
  - 3 hits from IP `a` pass. The 4th → `{ok:false, reason:"visitor"}` with `retryAfterSec` between 1 and 600.
  - 10 hits from IP `a` spread 11 minutes apart pass. The 11th → `visitor`.
  - Recipient `r@x.co` from IPs `a`, `b`, `c`: the 3rd → `reason:"recipient"`.
  - 40 hits from distinct IPs and recipients pass. The 41st → `reason:"site"`.
  - The same hits at `nowMs + 86_400_000` pass again (new UTC day).
  - `hashId("s","1.2.3.4")` is stable, differs from `hashId("t","1.2.3.4")`, and does not contain `1.2.3.4`. `hashId("s"," A@B.co ") === hashId("s","a@b.co")`.
  - A counter that throws makes `checkLimits` reject, so the server wrapper's fallback is the only fallback path.
- [ ] **Step 2: Run** `node --test tests/rate-limit.test.mjs`. Expected: FAIL.
- [ ] **Step 3: Implement `lib/rate-limit.ts`, `lib/rate-limit.server.ts`, and the SQL migration.** The SQL: table `form_rate_limits(key text primary key, count int not null, expires_at timestamptz not null)` with RLS enabled and **no policies**. Function `hit_rate_limit` is `security definer` with `set search_path = public`. It deletes rows whose `expires_at < now() - interval '1 day'`, then upserts `(p_key, 1, now() + make_interval(secs => p_ttl_seconds))`. On conflict it sets `count = count + 1` (or resets to 1 if expired) and returns `count`. `revoke all on form_rate_limits from anon, authenticated`, then `grant execute on function hit_rate_limit to anon`.
- [ ] **Step 4: Run** `npm test` and `node_modules/.bin/tsc --noEmit`. Expected: pass, no type errors.
- [ ] **Step 5: Commit** `feat(security): shared rate limiter for form submissions`

### Task 3: Contact route on Resend with validation, limits and confirmation

**Files:**
- Create: `lib/contact-options.ts`, `lib/contact-validate.ts`, `lib/email/send.ts` (logic, testable), `lib/email/send.server.ts` (`import "server-only"` + re-export)
- Modify: `app/api/contact/route.ts` (full rewrite), `components/ContactForm.tsx:10-16` (import `BUDGETS`), `components/ContactForm.tsx:117-120` (error copy)
- Test: `tests/contact-validate.test.mjs`, `tests/email-send.test.mjs`

**Interfaces:**
- Consumes: Task 1 `Inquiry`, `render*`. Task 2 `checkLimits`, `getCounter`, `clientIp`, `hashId`.
- Produces:
  - `lib/contact-options.ts`: `export const BUDGETS = ["a free demo","a low budget build","a solid budget build","a high budget build","a custom arrangement"] as const`
  - `lib/contact-validate.ts` (imports `./sanitize.ts`, `./contact-options.ts`):
    - `validateContact(body: unknown): { ok: true; data: Inquiry } | { ok: false; status: 400; error: string }`: rules from the current route, plus budget must be in `BUDGETS`, email ≤ 254 chars, and email domain is not `larpn.dev` (prevents mail loops)
    - `isAllowedOrigin(origin: string | null, requestUrl: string): boolean`: true only when `origin === new URL(requestUrl).origin`
    - `MAX_BODY_BYTES = 10_000`
  - `lib/email/send.server.ts`:
    - `type SendOutcome = "sent" | "quota" | "failed"`
    - `classifyResendError(name: string | undefined): "quota" | "failed"`: `daily_quota_exceeded`, `monthly_quota_exceeded`, `rate_limit_exceeded` → `"quota"`
    - `sendInquiry(i: Inquiry, client?: Pick<Resend,"emails">): Promise<SendOutcome>`: sends the owner email to `CONTACT_INBOX` first. If that fails → its outcome. If it succeeds, sends the confirmation to `i.email`. A confirmation failure is only `console.warn`'d and the result is still `"sent"`.
    - `sendFaqForReview(q: { question: string; submittedBy: string }, client?): Promise<SendOutcome>`
    - `emailConfigured(): boolean`: true when both `RESEND_API_KEY` and `CONTACT_INBOX` are set

- [ ] **Step 1: Write failing tests.**
  - `contact-validate`: a valid body → ok. Budget `"a million dollars"` → 400. Email `x@larpn.dev` → 400. A 255-char email → 400. A name with `\n` → 400. A non-object body → 400.
  - `isAllowedOrigin("https://larpn.dev","https://larpn.dev/api/contact")` → true. `isAllowedOrigin("https://evil.com", …)` → false. `isAllowedOrigin(null, …)` → false.
  - `email-send` (fake client recording calls): the owner send ok + the confirmation erroring → `"sent"`, with 2 calls, the 1st to `CONTACT_INBOX`, the 2nd to the visitor. The owner send returning `{error:{name:"daily_quota_exceeded"}}` → `"quota"` and no 2nd call. The owner send throwing → `"failed"`. Set `process.env.CONTACT_INBOX` in the test. Import from a path that does not pull `server-only`: put the logic in `lib/email/send.ts` and have `send.server.ts` re-export it after `import "server-only"`.
- [ ] **Step 2: Run** the two test files. Expected: FAIL.
- [ ] **Step 3: Implement the modules and rewrite `app/api/contact/route.ts`** in this order:
  1. `content-length > MAX_BODY_BYTES` → 413.
  2. `!isAllowedOrigin` → 403.
  3. Parse the JSON.
  4. Honeypot → `{ok:true}`, no send.
  5. `validateContact` → its 400.
  6. `!emailConfigured()` → 503 `failed`, logging which var is missing.
  7. `checkLimits({ ip: hashId(secret, clientIp(req)), recipient: hashId(secret, email) }, getCounter(), Date.now())` → 429 `{error:"rate_limited"}` with a `Retry-After` header.
  8. `sendInquiry` → `sent` gives 200 `{ok:true}`, `quota` gives 503 `{error:"busy"}`, `failed` gives 502 `{error:"failed"}`.
  
  ContactForm copy: on 429, "You've sent a few messages already. Please try again later, or email info@larpn.dev." On anything else, keep the current text. Keep the mailto fallback.
- [ ] **Step 4: Run** `npm test` and `node_modules/.bin/tsc --noEmit`. Expected: pass.
- [ ] **Step 5: Commit** `fix(contact): send through Resend with confirmation, limits and validation`

### Task 4: Move the FAQ email to Resend and remove Web3Forms

**Files:**
- Modify: `app/api/faqs/route.ts:4,78-86`, `lib/submit-form.ts` (whole file), `next.config.ts:10-11,28`, `app/faqs/community/page.tsx:161,416`, `app/privacy/page.tsx:~139` (one sentence), `.env.local.example` (whole file)
- Delete: `lib/form-delivery.server.ts`
- Test: `tests/submit-form.test.mjs`

**Interfaces:**
- Consumes: Task 3 `sendFaqForReview`, `emailConfigured`. Task 2 `checkLimits` (ip + site only, no recipient).
- Produces: `submitForm(path, fields): Promise<"accepted" | "emailed">` (same signature). It returns `"emailed"` when the response JSON has `emailed: true`, and throws `SubmitError extends Error { status: number }` when the response is not ok.

- [ ] **Step 1: Write a failing test**: stub `globalThis.fetch`. `{ok:true, emailed:true}` → `"emailed"`. `{ok:true}` → `"accepted"`. A 429 → rejects with `SubmitError` where `status === 429`. Fetch is called exactly once, never for `api.web3forms.com`.
- [ ] **Step 2: Run** it. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - FAQ route `delivery === "email"` branch: origin check, rate limit, `sendFaqForReview`, then `{ ok: true, emailed: true }`. Status mapping as in Task 3.
  - Delete `lib/form-delivery.server.ts`.
  - CSP: remove `https://api.web3forms.com` and its comment.
  - Community page copy at :416 → "We'll email your question and optional name to our team for review." At :161, show the Task 3 rate-limit text on 429.
  - Privacy page: add "When you use the contact form we send you one confirmation email, and we keep a one-way hash of your IP address for up to two days to stop abuse."
  - `.env.local.example`: replace the Web3Forms block with `RESEND_API_KEY`, `CONTACT_INBOX`, `RATE_LIMIT_SECRET` (with the hint `node -e "console.log(crypto.randomBytes(32).toString('hex'))"`), and fix the stale `NEXT_PUBLIC_SUPABASE_*` names to `SUPABASE_URL` / `SUPABASE_ANON_KEY`.
  - Local `.env.local`: delete the `WEB3FORMS_ACCESS_KEY` line, and add `CONTACT_INBOX` and a generated `RATE_LIMIT_SECRET`. Leave the `RESEND_API_KEY` value to the owner.
- [ ] **Step 4: Verify.** `npm test` passes, `tsc --noEmit` is clean, and `grep -rni web3forms app components lib next.config.ts .env.local.example .env.local` prints nothing.
- [ ] **Step 5: Commit** `chore: remove Web3Forms, FAQ email goes through Resend`

### Task 5: Accounts and DNS (owner-approved, one item at a time)

Nothing here changes code. Each item needs the owner's explicit OK at the time.

- [ ] **Resend key.** Owner revokes the old key in Resend → API Keys. Owner creates a **Sending access** key limited to `larpn.dev` and pastes it into `.env.local` themselves (never in chat).
- [ ] **Resend domain.** Resend → Domains → `larpn.dev` must show **Verified** for sending and receiving. If DKIM is pending, set the `resend._domainkey` TXT in Vercel DNS to the value Resend shows (the current value is from May 2026).
- [ ] **Supabase.** Apply `supabase/migrations/20261221_form_rate_limits.sql` (Supabase MCP `apply_migration` or the SQL editor). Check: `select hit_rate_limit('test', 60)` returns 1, then 2.
- [ ] **DNS cleanup** in Vercel → Domains → `larpn.dev`:
  - Delete `TXT @ brevo-code:…` (`rec_10e1d6bb5d830b07f4afed49`), `CNAME brevo1._domainkey` (`rec_3893ebd28a5993bd84d973b2`) and `CNAME brevo2._domainkey` (`rec_7106aba3d23af50e58b2e119`).
  - Change `_dmarc` (`rec_cd654ca77c7d30b8a24a7dcf`) to `v=DMARC1; p=none;`.
  - Keep: the Resend MX/CNAMEs/DKIM, `google-site-verification`, CAA and ALIAS.
- [ ] **Web3Forms.** Owner deletes the access key or account at web3forms.com. The key used to be public, so anyone holding it can still email the owner.
- [ ] **Production env** (the Vercel account that actually hosts larpn.dev; it is not the connected team): set `RESEND_API_KEY`, `CONTACT_INBOX`, `RATE_LIMIT_SECRET`, and delete `WEB3FORMS_ACCESS_KEY`.
- [ ] **Brevo.** Owner removes the domain from Brevo or closes the account.

### Task 6: End-to-end check (localhost), then hand back

- [ ] `npm test`, `node_modules/.bin/tsc --noEmit` and `npm run build` all pass.
- [ ] A real submission on `http://localhost:3000/contact`:
  - Gmail gets the branded inquiry, and Reply goes to the visitor.
  - The test address gets the branded confirmation.
  - Gmail "Show original" shows `SPF: PASS`, `DKIM: PASS`, `DMARC: PASS`.
- [ ] 4 quick submissions → the 4th shows the "sent a few messages already" text, and no 4th email arrives.
- [ ] A filled honeypot (`curl` with `"honeypot":"x"` and `Origin: http://localhost:3000`) → 200 and no email. The same request without `Origin` → 403.
- [ ] After DMARC passes on real mail: owner OK → change `_dmarc` to `v=DMARC1; p=quarantine;`.
- [ ] Push to GitHub / deploy only on the owner's explicit go-ahead.

### ~~Task 7: forward info@ to Gmail~~ — dropped

Owner chose a **Resend Inbox** for `info@larpn.dev` (resend.com/inboxes, 3 free; read and reply there as info@). No forwarding code needed. Mail received there also counts toward the 100/day Resend quota.

## Threats considered

| Threat | Control |
|---|---|
| Bot spam | Honeypot, same-origin check, 3/10 min + 10/day per IP, 40/day site cap. If spam continues, add Vercel BotID or Cloudflare Turnstile. |
| Email-bombing a stranger through confirmations | 2/day per recipient, no visitor free text in confirmations, strict name filter |
| HTML/script injection into the owner email | `escapeHtml` on every field, budget allowlist, no remote images |
| Header injection | CR/LF stripped from the subject; Resend's JSON API has no raw headers |
| Draining the free quota (denial of service) | 40/day site cap below Resend's 100; `busy` reply plus the mailto fallback |
| Leaked Resend key | Sending-only key limited to one domain, server-only env, never logged; old key revoked |
| Privacy (GDPR/CCPA) | IPs and emails stored only as salted hashes for ≤ 2 days, disclosed in the privacy page |
| Oversized payloads | 10 KB body cap, field length caps (name/email/budget 120, note 2000) |
| Spoofing larpn.dev mail | SPF + DKIM via Resend, DMARC moved to `quarantine` after checks |
| Mail loops | Visitor emails at `larpn.dev` rejected |
