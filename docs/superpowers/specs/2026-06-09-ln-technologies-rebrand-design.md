# LN Technologies — Rebrand, Speed & Contact Upgrade — Design Spec

**Date:** 2026-06-09
**Status:** Approved (pending spec review)
**Scope:** Frontend rebrand + math identity, performance pass, phone number, custom-domain email setup.

---

## 1. Overview

Four coordinated workstreams, brainstormed and decided with the owner:

| # | Workstream | Summary |
|---|------------|---------|
| A | **Rebrand + `ln` math identity** | `LARPN` → `ln` (display name *LN Technologies*); weave mathematically-accurate natural-log copy into existing slots. |
| B | **Performance** | Make navigation feel near-instant: shorten the intro loader, keep the Spline 3D scene warm across navigation (desktop), lighten route transitions, prefetch routes. |
| C | **Phone number** | Add click-to-call `+1 (571) 498-7499` to the footer and contact page. |
| D | **Custom-domain email** | A single free `info@larpn.dev` mailbox (Zoho Mail Free) that sends & receives; route the contact form to it. Includes an owner action checklist (DNS at Vercel). |

**Intentional naming split (not a bug):** the brand *display* name becomes **LN Technologies** with an `ln` wordmark, but the owned domain stays **`larpn.dev`**, so the unified email is **`info@larpn.dev`**. Code/comments/`package.json` use `ln`/LN Technologies; the domain and favicon image (`/larpn.jpg`) are deliberately left as-is.

---

## 2. Workstream A — Rebrand + `ln` identity

### A.1 Wordmark
Lowercase, function-style `ln` with the existing ember accent dot, replacing `LARPN.` everywhere it renders:

- **Navbar** (`components/Navbar.tsx`) — `LARPN` + ember `.` → `ln` + ember `.`. Tighten the letter-spacing for the mark (the current `tracking-[0.35em]` is tuned for 5 uppercase letters and looks sparse on 2 lowercase ones).
- **Footer** (`components/Footer.tsx`) — same wordmark swap in the header block.
- **Footer giant watermark** — `LARPN` → `ln` (the oversized `text-[20vw]` home-only mark).
- **Loading screen** (`components/LoadingScreen.tsx`) — text mark `LARPN` → `ln`; image `alt` → `LN Technologies` (image file unchanged).

### A.2 Display name & metadata
- `app/layout.tsx` — title `LARPN — Engineering the Future` → **`LN Technologies — Engineering the Future`**; description `LARPN crafts…` → **`LN Technologies crafts…`**.
- `package.json` `name` → `ln-technologies`. (`package-lock.json` name follows.)
- Body copy in `app/terms/page.tsx`, `app/privacy/page.tsx`, `app/faqs/page.tsx` — every prose `LARPN` → `LN Technologies`.
- Contact API (`app/api/contact/route.ts`) — `from_name` → `LN Technologies Contact`; `subject` → `` `LN Technologies inquiry from ${name}` `` *(also touched by workstream D)*.
- `ContactForm.tsx` greeting `Hi LARPN,` → `Hi LN Technologies,`.
- Code comments referencing LARPN updated where they're brand-facing; **`larpn_*` localStorage keys are left unchanged** (renaming would silently reset visitors' saved FAQ likes).

### A.3 `ln`-themed copy — **fixed lines, woven into existing slots** (no rotation, no new sections)

Every line is *true of the natural logarithm*; the justification column is the accuracy guarantee the owner asked for.

| Slot | Current | New | Why it's mathematically accurate |
|------|---------|-----|----------------------------------|
| Hero eyebrow (`Hero.tsx`) | `LARPN — Est. 2026` | **`ln — defined for x > 0`** | The domain of `ln(x)` is the positive reals; it's undefined for x ≤ 0. |
| Footer tagline lead (`Footer.tsx`) | `Engineering the future, line by line. Custom software, web apps, and refined interfaces for ambitious teams.` | **`We turn products into sums.`** prepended; keep the existing `Custom software, web apps, and refined interfaces for ambitious teams.` sentence. | `ln(a·b) = ln(a) + ln(b)` — the defining logarithm product rule. |
| Loading screen line (`LoadingScreen.tsx`) | `LARPN.` | wordmark `ln.` **plus** a small line **`ln(1) = 0`** | `ln(1)` is exactly `0` — the natural starting point. |
| Hero `<h1>` + subhead | *unchanged* | *unchanged* — "Engineering the future, line by line." stays | — |
| Footer sign-off | `Engineered in the dark.` | *unchanged* (no `∎` added) | — |

**Reserve pool** (kept in this spec for future swaps / optional rotation later — not shipped in v1):
- `We only take positive inputs.` — domain is x > 0.
- `The inverse of exponential hype.` — `ln = exp⁻¹` (inverse of `eˣ`).
- `Unbounded, and never in a hurry.` — `ln(x) → ∞` as `x → ∞`, but slower than any positive power.
- `Monotonic. Always increasing.` — `ln` is strictly increasing on its domain (`d/dx ln x = 1/x > 0`).

---

## 3. Workstream B — Performance ("feels instant")

Chosen approach: **keep the branded intro loader (shortened) + optimize everything else.** Cookie-skip of the loader was explicitly *not* chosen.

### B.1 Shorten the intro loader
`components/LoadingScreen.tsx` currently fades at `1400ms` and unmounts at `2100ms`. Cut to roughly **fade ~800ms / unmount ~1200ms** (final values tuned during implementation to keep the logo breath animation legible). Keep it on every load.

### B.2 Keep the Spline scene warm across navigation — **persistent background (desktop)**
**Problem:** navigating back to `/` re-mounts `Hero`, which re-creates the Spline `<canvas>` and re-initializes WebGL (expensive) even when the `.splinecode` is HTTP-cached.

**Solution:** split the hero into two units:
1. **`PersistentSplineBackground`** — a new component mounted **once** in the root layout (`app/layout.tsx`), *outside* `PageTransition` so it never unmounts. It owns the Spline canvas + error boundary + ember fallback. It is **route-aware**: visible (opacity 1, interactive scope unchanged) only on `/`, and visually hidden (e.g. `opacity-0`, `pointer-events-none`) on other routes — the WebGL context stays alive so returning home is instant with zero re-init.
2. **Hero foreground** — the overlay copy (eyebrow, h1, subhead, CTAs, scroll hint) stays on the home page (`app/page.tsx` / a slimmed `Hero`), rendered above the persistent background.

**Mobile is unchanged from today.** The persistence/visibility behavior is gated to desktop (matching the current breakpoint logic); on mobile the scene continues to render exactly as it does now, preserving the recently-restored iPhone 3D background and its tuning. The watermark-nuking logic and `EmberFallback` move with the canvas into the persistent component.

*Bounded refactor:* only `Hero.tsx`, `app/layout.tsx`, and `app/page.tsx` are touched; the Spline canvas internals (scene URL, watermark removal, fallback) are reused verbatim.

### B.3 Lighter route transitions
`components/PageTransition.tsx` uses `AnimatePresence mode="wait"`, so the exiting page's 180ms fade-out fully completes *before* the next page fades in — adding perceptible delay on every navigation. Change so the **incoming page appears immediately** (drop the exit-wait: switch away from `mode="wait"`, or remove the exit fade and keep only a fast ~120ms fade-in). Net effect: clicks feel instant, no "page freeze."

### B.4 Route prefetching
Ensure primary routes are prefetched so navigation is instant on production:
- Confirm the navbar `<Link>`s prefetch (Next default) and add **hover-prefetch on the `ln` wordmark** (it's a frequent "back home" target and currently uses imperative `router.push` in some cases). Use `router.prefetch('/')` on hover / focus.
- Keep transitions/prefetch honest about environment: **local dev is much slower than production**; the structural fixes above are what make prod feel instant.

**Out of scope (YAGNI):** cookie-based loader skipping (owner kept the loader), service workers, and any change to the existing strong asset caching in `next.config.ts`.

---

## 4. Workstream C — Phone number

- Number: display **`+1 (571) 498-7499`**, link **`tel:+15714987499`** (click-to-call).
- **Footer** (`components/Footer.tsx`) — add to the `Connect` column items, alongside `Contact` and the email.
- **Contact page** (`app/contact/…`) — add a click-to-call entry near the email / contact form.
- Styling matches existing footer/contact link treatment (ember hover, light weight).

---

## 5. Workstream D — Custom-domain email (`info@larpn.dev`, Zoho Mail Free)

Goal: one free mailbox at the owned domain that **sends and receives**, with the contact form delivering into it.

### D.1 Code changes (in this repo)
- `app/api/contact/route.ts` — `CONTACT_DESTINATION` `o.18hamdan@outlook.com` → **`info@larpn.dev`** (used in the service-offline error message); `from_name`/`subject` already updated in A.2. `replyto` stays set to the submitter's address so replies sent from Zoho go straight to the prospect.
- `components/Footer.tsx` — `mailto:o.18hamdan@outlook.com` → **`mailto:info@larpn.dev`** (and any displayed address).
- Replace **every** remaining `o.18hamdan@outlook.com` reference with `info@larpn.dev`. Confirmed occurrences in user-facing code: `components/Footer.tsx`, `components/ContactForm.tsx`, `components/CTA.tsx`, `app/contact/page.tsx`, `app/terms/page.tsx`, `app/privacy/page.tsx`, `app/api/contact/route.ts`.

### D.2 Owner action checklist (outside the repo)

> The contact form keeps using **Web3Forms** (free). Web3Forms delivers to the email tied to its access key, so the key must be regenerated for the new address.

**Zoho Mail Free — create the mailbox**
1. Go to **zoho.com/mail** → **Sign Up → "Sign up with a domain you already own"** → enter `larpn.dev`. Choose the **Forever Free** plan.
2. **Verify domain ownership:** Zoho shows a TXT (or CNAME) verification record. In **Vercel → your project → Domains → `larpn.dev` → DNS Records**, add the exact record Zoho displays (value is account-specific, e.g. TXT `@` = `zoho-verification=zb…zmverify.zoho.com`). Click **Verify** in Zoho.
3. **Create the mailbox** `info@larpn.dev` and set a password.

**DNS records to add in Vercel** (US data center values shown — use whatever Zoho assigns if different, e.g. `.eu`):

| Type | Name/Host | Value | Priority |
|------|-----------|-------|----------|
| MX | `@` | `mx.zoho.com` | 10 |
| MX | `@` | `mx2.zoho.com` | 20 |
| MX | `@` | `mx3.zoho.com` | 50 |
| TXT (SPF) | `@` | `v=spf1 include:zoho.com ~all` | — |
| TXT (DKIM) | `<selector>._domainkey` | the `v=DKIM1; k=rsa; p=…` value Zoho generates (Zoho Admin → Email Config → DKIM) | — |
| TXT (DMARC, recommended) | `_dmarc` | `v=DMARC1; p=none; rua=mailto:info@larpn.dev` | — |

*Notes:* if SPF/another TXT already exists on `@`, merge rather than duplicate. DKIM selector + value are generated in the Zoho admin console after the mailbox exists.

**Point the contact form at the new inbox**
4. At **web3forms.com**, regenerate an access key using **`info@larpn.dev`** (confirm via the email that now lands in Zoho).
5. In **Vercel → Project → Settings → Environment Variables**, set **`WEB3FORMS_ACCESS_KEY`** to the new key, then **redeploy**.

**Verify**
6. Send a test email to `info@larpn.dev` (receive check) and submit the live contact form (delivery check); confirm both land in the Zoho inbox and that replying from Zoho works.

---

## 6. Files touched (code)

| File | A | B | C | D |
|------|---|---|---|---|
| `components/Navbar.tsx` | wordmark | hover-prefetch home | | |
| `components/Footer.tsx` | wordmark, watermark, tagline | | phone | email link |
| `components/LoadingScreen.tsx` | wordmark, `ln(1)=0`, alt | shorten timings | | |
| `components/Hero.tsx` | eyebrow | split bg/foreground | | |
| `app/layout.tsx` | metadata | mount `PersistentSplineBackground` | | |
| `app/page.tsx` | | hero foreground | | |
| `components/PersistentSplineBackground.tsx` *(new)* | | persistent Spline | | |
| `components/PageTransition.tsx` | | lighter transition | | |
| `app/api/contact/route.ts` | from_name/subject | | | destination |
| `components/ContactForm.tsx` | greeting | | | |
| `app/contact/page.tsx` | | | phone | email |
| `components/CTA.tsx` | | | | email |
| `app/terms/page.tsx`, `app/privacy/page.tsx`, `app/faqs/page.tsx` | brand copy | | | email |
| `package.json` | name | | | |

---

## 7. Testing / acceptance

- **A:** wordmark reads `ln.` in navbar/footer/loader; giant watermark is `ln`; the four themed lines appear exactly as specified; hero h1 and sign-off unchanged; no stray `LARPN` in user-facing copy (grep).
- **B:** intro loader is visibly shorter; on **desktop**, navigate Home → a sub-page → Home and confirm the 3D scene does **not** reload (no flash/re-init); mobile 3D background unchanged; page-to-page navigation has no exit "freeze."
- **C:** phone link dials on mobile (`tel:`) and shows in footer + contact page.
- **D:** test inbound email and a contact-form submission both arrive at `info@larpn.dev`; reply from Zoho reaches the original sender.

---

## 8. Build sequence (for the implementation plan)

1. **A — rename + themed copy** (pure text/markup; lowest risk; unblocks brand consistency).
2. **C — phone number** (tiny, isolated).
3. **D — email code changes** (destination + links) — paired with the owner running the DNS/Zoho/Web3Forms checklist.
4. **B — performance**: (i) shorten loader, (ii) lighten `PageTransition`, (iii) prefetch, then (iv) the `PersistentSplineBackground` refactor last (largest change, verified on desktop + mobile).
