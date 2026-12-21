# LN Technologies Rebrand, Speed & Contact Upgrade Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebrand LARPN → `ln` / *LN Technologies* with mathematically-accurate natural-log copy, make navigation feel near-instant, add a click-to-call phone number, and unify contact to `info@larpn.dev`.

**Architecture:** Pure Next.js (App Router) frontend changes plus one server route tweak. The only structural change is splitting the hero into a reusable `SplineScene`, a desktop-only **persistent** background mounted once in the root layout (so the 600 KB WebGL scene never re-initializes on home navigation), and a slimmed `Hero` foreground. Everything else is copy, markup, and config.

**Tech Stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind v4, framer-motion, `@splinetool/react-spline`. Email stays on Web3Forms (free) → new Zoho mailbox.

**Spec:** `docs/superpowers/specs/2026-06-09-ln-technologies-rebrand-design.md`

### Testing note (read first)
This project has **no unit-test framework** — `package.json` only defines `lint` and `build`. Per the writing-plans guidance to follow established patterns, each task is verified with the project's real tools:
- `npm run lint` — ESLint (catches `react/no-unescaped-entities`, unused imports, etc.)
- `npm run build` — full type-check + production build (catches TS errors, SSR/hydration issues)
- Targeted **Grep** assertions (string present / absent)
- Manual browser checks for the visual/perf items (called out explicitly where needed)

`npm run build` is the heavy gate — run it at the end of each task. `npm run lint` is the fast gate — run it after every edit.

---

## Task 0: Create the feature branch

- [ ] **Step 1: Branch off `main`**

The repo is on the default branch `main`; do not commit there directly.

```bash
git checkout -b feat/ln-technologies-rebrand
```

Expected: `Switched to a new branch 'feat/ln-technologies-rebrand'`

---

## Task 1: `ln` wordmark across chrome + shortened loader

**Files:**
- Modify: `components/Navbar.tsx` (wordmark + prefetch-home)
- Modify: `components/Footer.tsx` (wordmark, watermark, tagline, copyright)
- Modify: `components/LoadingScreen.tsx` (wordmark, `ln(1) = 0` line, alt, shortened timings)

> Covers spec A (wordmark/watermark/tagline) and the B "shorten loader" + Navbar prefetch items — grouped by file so each file is edited once.

- [ ] **Step 1: Navbar — swap wordmark to `ln` and prefetch home on hover**

In `components/Navbar.tsx`, replace the wordmark `Link` block (currently lines ~85-90):

```tsx
        {/* Wordmark */}
        <Link href="/" className="group">
          <span className="text-white font-medium text-sm tracking-[0.35em]">
            LARPN
          </span>
          <span className="ml-1 text-ember">.</span>
        </Link>
```

with (lowercase mark, tighter tracking, hover/focus prefetch of `/` so returning home is instant):

```tsx
        {/* Wordmark */}
        <Link
          href="/"
          className="group"
          onMouseEnter={() => router.prefetch("/")}
          onFocus={() => router.prefetch("/")}
        >
          <span className="text-white font-medium text-sm tracking-[0.25em]">
            ln
          </span>
          <span className="ml-0.5 text-ember">.</span>
        </Link>
```

(`router` is already created via `useRouter()` at the top of the component — no new import.)

- [ ] **Step 2: Footer — wordmark, copyright, tagline, giant watermark**

In `components/Footer.tsx`:

(a) Wordmark block (~lines 44-49):

```tsx
            <Link href="/" className="inline-block mb-6">
              <span className="text-white font-medium text-sm tracking-[0.35em]">
                LARPN
              </span>
              <span className="ml-1 text-ember">.</span>
            </Link>
```
→
```tsx
            <Link href="/" className="inline-block mb-6">
              <span className="text-white font-medium text-sm tracking-[0.25em]">
                ln
              </span>
              <span className="ml-0.5 text-ember">.</span>
            </Link>
```

(b) Tagline `<p>` (~lines 50-53) — lead with the product-rule line, keep the descriptor:

```tsx
            <p className="text-white/40 text-sm font-light leading-relaxed max-w-sm mb-7">
              Engineering the future, line by line. Custom software, web apps,
              and refined interfaces for ambitious teams.
            </p>
```
→
```tsx
            <p className="text-white/40 text-sm font-light leading-relaxed max-w-sm mb-7">
              We turn products into sums. Custom software, web apps, and refined
              interfaces for ambitious teams.
            </p>
```

(c) Copyright line (~line 84):

```tsx
              © 2026 LARPN — All rights reserved.
```
→
```tsx
              © 2026 LN Technologies — All rights reserved.
```

(d) Giant watermark (~line 111):

```tsx
            LARPN
```
→
```tsx
            ln
```

- [ ] **Step 3: LoadingScreen — shorten timings**

In `components/LoadingScreen.tsx`, the effect (~lines 14-15):

```tsx
    const fadeT = setTimeout(() => setFadingOut(true), 1400);
    const removeT = setTimeout(() => {
      setMounted(false);
      document.body.style.overflow = "";
    }, 2100);
```
→ (fade starts at 800 ms; the 700 ms opacity transition completes exactly at unmount = 1500 ms, vs. the old 2100 ms)
```tsx
    const fadeT = setTimeout(() => setFadingOut(true), 800);
    const removeT = setTimeout(() => {
      setMounted(false);
      document.body.style.overflow = "";
    }, 1500);
```

- [ ] **Step 4: LoadingScreen — `ln` wordmark + `ln(1) = 0` line + image alt**

Replace the single wordmark `<p>` (~lines 38-41):

```tsx
      <p className="text-white/40 text-[10px] tracking-[0.4em] uppercase font-light">
        <span className="text-white">LARPN</span>
        <span className="text-ember">.</span>
      </p>
```
with a stacked wordmark + math line:
```tsx
      <div className="flex flex-col items-center gap-2">
        <p className="text-white/40 text-[10px] tracking-[0.4em] uppercase font-light">
          <span className="text-white">ln</span>
          <span className="text-ember">.</span>
        </p>
        <p className="text-white/30 text-[10px] tracking-[0.3em] font-light">
          ln(1) = 0
        </p>
      </div>
```

Then update the logo image `alt` (~line 80):

```tsx
          alt="LARPN"
```
→
```tsx
          alt="LN Technologies"
```

- [ ] **Step 5: Lint**

Run: `npm run lint`
Expected: no errors (warnings unrelated to these files are acceptable, but there should be no new ones).

- [ ] **Step 6: Build**

Run: `npm run build`
Expected: `✓ Compiled successfully` and the build finishes with no type errors.

- [ ] **Step 7: Commit**

```bash
git add components/Navbar.tsx components/Footer.tsx components/LoadingScreen.tsx
git commit -m "feat: ln wordmark across chrome + shorter intro loader"
```

---

## Task 2: Brand name in metadata, package, and prose

**Files:**
- Modify: `app/layout.tsx` (metadata title/description only)
- Modify: `package.json` (name)
- Modify: `components/ContactForm.tsx` (greeting)
- Modify: `app/faqs/page.tsx` (brand copy)
- Modify: `app/terms/page.tsx` (brand copy, replace-all)
- Modify: `app/privacy/page.tsx` (brand copy, replace-all)

> Covers spec A "display name & metadata". The legal pages get a blanket `LARPN` → `LN Technologies`. Possessives become `LN Technologies&apos;s` / `LN Technologies's` (reads slightly oddly in two legal sentences) — acceptable for this pass; the owner can refine wording later.

- [ ] **Step 1: layout metadata**

In `app/layout.tsx`, the `metadata` object (~lines 14-17):

```tsx
  title: "LARPN — Engineering the Future",
  description:
    "LARPN crafts custom software, web apps, SaaS products, and refined interfaces for ambitious teams.",
```
→
```tsx
  title: "LN Technologies — Engineering the Future",
  description:
    "LN Technologies crafts custom software, web apps, SaaS products, and refined interfaces for ambitious teams.",
```

(Leave the `icons` block pointing at `/larpn.jpg` — intentional per spec.)

- [ ] **Step 2: package.json name**

In `package.json` (line 2):

```json
  "name": "larpn-website",
```
→
```json
  "name": "ln-technologies",
```

(`package-lock.json`'s `name` fields are cosmetic and resync on the next `npm install`; no action needed now.)

- [ ] **Step 3: ContactForm greeting**

In `components/ContactForm.tsx` (~line 241):

```tsx
                  Hi LARPN, I&apos;m{" "}
```
→
```tsx
                  Hi LN Technologies, I&apos;m{" "}
```

- [ ] **Step 4: FAQs brand copy**

In `app/faqs/page.tsx` (~line 176):

```tsx
                Everything you might want to know about working with LARPN —
```
→
```tsx
                Everything you might want to know about working with LN Technologies —
```

- [ ] **Step 5: Terms — replace every `LARPN`**

Use the Edit tool on `app/terms/page.tsx` with `replace_all: true`:
- old: `LARPN`
- new: `LN Technologies`

(Replaces all 9 occurrences including the `title`, the description, and `LARPN&apos;s` → `LN Technologies&apos;s`.)

- [ ] **Step 6: Privacy — replace every `LARPN`**

Use the Edit tool on `app/privacy/page.tsx` with `replace_all: true`:
- old: `LARPN`
- new: `LN Technologies`

(Replaces all 3 occurrences including `title` and `LARPN's` → `LN Technologies's`.)

- [ ] **Step 7: Verify no unintended `LARPN` remains in user-facing copy**

Run (ripgrep): `rg -n "LARPN" app components`
Expected remaining matches are ONLY the intentional/internal ones:
- `components/BrandList.tsx` (code comment), `components/PyramidAnimation.tsx` (code comment)
- the Hero eyebrow in `components/Hero.tsx` — **still `LARPN — Est. 2026` here; it is changed in Task 6**

There must be **no** `LARPN` left in: `Navbar.tsx`, `Footer.tsx`, `LoadingScreen.tsx`, `layout.tsx`, `ContactForm.tsx`, `faqs/page.tsx`, `terms/page.tsx`, `privacy/page.tsx`. (`/larpn.jpg` and `larpn_*` storage keys are intentional and won't match this pattern.)

- [ ] **Step 8: Lint + build**

Run: `npm run lint` → Expected: clean.
Run: `npm run build` → Expected: `✓ Compiled successfully`.

- [ ] **Step 9: Commit**

```bash
git add app/layout.tsx package.json components/ContactForm.tsx app/faqs/page.tsx app/terms/page.tsx app/privacy/page.tsx
git commit -m "feat: rename brand to LN Technologies in metadata and copy"
```

---

## Task 3: Phone number (footer + contact page)

**Files:**
- Modify: `components/Footer.tsx` (Connect column item)
- Modify: `app/contact/page.tsx` (click-to-call CTA)

> Spec C. Display `+1 (571) 498-7499`, link `tel:+15714987499`.

- [ ] **Step 1: Footer Connect column**

In `components/Footer.tsx`, the `Connect` column `items` array (~lines 15-20):

```tsx
  {
    label: "Connect",
    items: [
      { label: "Contact", href: "/contact" },
      { label: "Email", href: "mailto:o.18hamdan@outlook.com" },
    ],
  },
```
→ (add the phone item; the email string is unified in Task 4)
```tsx
  {
    label: "Connect",
    items: [
      { label: "Contact", href: "/contact" },
      { label: "Email", href: "mailto:o.18hamdan@outlook.com" },
      { label: "+1 (571) 498-7499", href: "tel:+15714987499" },
    ],
  },
```

- [ ] **Step 2: Contact page click-to-call CTA**

In `app/contact/page.tsx`, immediately after the email `<a>` closes (~line 42) and before the `<button>` (~line 43), insert a matching phone CTA:

```tsx
              <a
                href="tel:+15714987499"
                className="group inline-flex items-center gap-2 px-6 py-3 border border-white/15 text-white rounded-full text-sm font-light hover:border-ember hover:text-ember transition-colors"
              >
                +1 (571) 498-7499
                <ArrowUpRight
                  size={14}
                  className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                />
              </a>
```

(`ArrowUpRight` is already imported in this file — no new import.)

- [ ] **Step 3: Lint + build**

Run: `npm run lint` → Expected: clean.
Run: `npm run build` → Expected: `✓ Compiled successfully`.

- [ ] **Step 4: Manual check (optional but recommended)**

Run `npm run dev`, open the contact page and scroll the footer; confirm the phone shows and (on a phone or with devtools device mode) the `tel:` link is tappable.

- [ ] **Step 5: Commit**

```bash
git add components/Footer.tsx app/contact/page.tsx
git commit -m "feat: add click-to-call phone number to footer and contact page"
```

---

## Task 4: Unify contact email to `info@larpn.dev`

**Files:**
- Modify: `components/Footer.tsx`, `components/ContactForm.tsx`, `components/CTA.tsx`, `app/contact/page.tsx`, `app/terms/page.tsx`, `app/privacy/page.tsx` (email string)
- Modify: `app/api/contact/route.ts` (destination constant + from_name + subject)

> Spec D (code portion). The mailbox/DNS/Web3Forms-key steps are the owner's, listed in the spec's §5.2 checklist. Every occurrence is the exact literal `o.18hamdan@outlook.com`, so a per-file `replace_all` is safe.

- [ ] **Step 1: Replace the email literal everywhere**

Use the Edit tool with `replace_all: true`, old = `o.18hamdan@outlook.com`, new = `info@larpn.dev`, on each of these files:
- `components/Footer.tsx` (1 occurrence — the `mailto:` href)
- `components/ContactForm.tsx` (1 — `FALLBACK_MAILTO` constant)
- `components/CTA.tsx` (2 — href + visible text)
- `app/contact/page.tsx` (2 — href + visible text)
- `app/terms/page.tsx` (2 — href + visible text)
- `app/privacy/page.tsx` (6 — three href/text pairs)
- `app/api/contact/route.ts` (1 — `CONTACT_DESTINATION` constant)

- [ ] **Step 2: Update contact route from_name + subject to the brand**

In `app/api/contact/route.ts`, the payload (~lines 79-80):

```ts
    from_name: "LARPN Contact",
    subject: `LARPN inquiry from ${name}`,
```
→
```ts
    from_name: "LN Technologies Contact",
    subject: `LN Technologies inquiry from ${name}`,
```

- [ ] **Step 3: Verify the old address is fully gone**

Run: `rg -n "o\.18hamdan@outlook\.com" app components`
Expected: **no matches.**

Run: `rg -n "info@larpn\.dev" app components`
Expected: matches in all seven files above.

- [ ] **Step 4: Lint + build**

Run: `npm run lint` → Expected: clean.
Run: `npm run build` → Expected: `✓ Compiled successfully`.

- [ ] **Step 5: Commit**

```bash
git add components/Footer.tsx components/ContactForm.tsx components/CTA.tsx app/contact/page.tsx app/terms/page.tsx app/privacy/page.tsx app/api/contact/route.ts
git commit -m "feat: unify contact email to info@larpn.dev"
```

> **Owner action (outside the repo, after deploy):** follow spec §5.2 — create the Zoho Mail Free `info@larpn.dev` mailbox, add the MX/SPF/DKIM/DMARC records in Vercel DNS, then regenerate the Web3Forms access key for `info@larpn.dev` and update the `WEB3FORMS_ACCESS_KEY` env var. Until the key is updated, form submissions still deliver to the old key's inbox.

---

## Task 5: Lighter route transitions

**Files:**
- Modify: `components/PageTransition.tsx`

> Spec B.3 — drop `AnimatePresence mode="wait"` so the incoming page paints immediately instead of waiting for the old page to fade out.

- [ ] **Step 1: Replace the transition with a fast fade-in**

Replace the entire body of `components/PageTransition.tsx` with:

```tsx
"use client";

import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import type { ReactNode } from "react";

// Fast fade-in on route change. We intentionally dropped the exit animation and
// `AnimatePresence mode="wait"`: waiting for the old page to fully fade out
// before the new one entered added a ~180ms "page freeze" to every click. Now
// the new page paints immediately (keyed on pathname) and fades in over 120ms,
// so navigation feels instant. The Navbar and the persistent Spline background
// live in the root layout, outside this, so they never re-mount on navigation.
export default function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "/";

  return (
    <motion.div
      key={pathname}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.12, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
```

- [ ] **Step 2: Lint + build**

Run: `npm run lint` → Expected: clean (note: `AnimatePresence` import is removed — confirm no unused-import error).
Run: `npm run build` → Expected: `✓ Compiled successfully`.

- [ ] **Step 3: Manual check**

`npm run dev`, click between Work / Templates / Studio / Contact. Expected: pages swap instantly with a quick fade, no visible "freeze" between them.

- [ ] **Step 4: Commit**

```bash
git add components/PageTransition.tsx
git commit -m "perf: drop exit-wait route transition for instant navigation"
```

---

## Task 6: Persistent desktop Spline background + Hero refactor

**Files:**
- Create: `lib/useIsDesktop.ts`
- Create: `components/SplineScene.tsx`
- Create: `components/PersistentSplineBackground.tsx`
- Modify: `components/Hero.tsx` (foreground + mobile-only background + `ln` eyebrow)
- Modify: `app/layout.tsx` (mount persistent background + z-10 content wrapper)

> Spec B.2 (the largest change) plus the spec A hero-eyebrow line. On **desktop** the scene is mounted once in the layout and kept warm across navigation (instant return home); on **mobile** the scene renders per-page inside `Hero` exactly as today.

- [ ] **Step 1: Create the viewport hook**

Create `lib/useIsDesktop.ts`:

```ts
"use client";

import { useEffect, useState } from "react";

// Returns null until mounted (the viewport is unknown during SSR), then true on
// >= 768px (Tailwind's `md`) and false below. The null phase lets consumers
// render a neutral placeholder and avoids both hydration mismatches and
// double-mounting the Spline canvas on first paint.
export function useIsDesktop(): boolean | null {
  const [isDesktop, setIsDesktop] = useState<boolean | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return isDesktop;
}
```

- [ ] **Step 2: Extract the reusable Spline canvas**

Create `components/SplineScene.tsx` (moves the Spline/error-boundary/fallback/watermark logic out of `Hero` so both the persistent layer and mobile `Hero` share one implementation):

```tsx
"use client";

import { Component, ReactNode, useState } from "react";
import dynamic from "next/dynamic";

// ─── Error boundary ────────────────────────────────────────────────────────

interface EBProps {
  children: ReactNode;
  fallback: ReactNode;
}
export class SplineErrorBoundary extends Component<
  EBProps,
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

// ─── Fallback (matches the orange ember palette) ───────────────────────────

export function EmberFallback() {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="relative w-80 h-80">
        <div
          className="absolute inset-0 rounded-full bg-ember/30 blur-[80px]"
          style={{ animation: "pulse 4s ease-in-out infinite" }}
        />
        <div
          className="absolute inset-12 rounded-full bg-ember/40 blur-[60px]"
          style={{ animation: "pulse 3s ease-in-out infinite" }}
        />
        <div className="absolute inset-24 rounded-full bg-ember-soft blur-[20px] opacity-80" />
      </div>
    </div>
  );
}

// Spline ships ~600 KB of WebGL/runtime code that is purely decorative here.
// Lazy-load it client-side so the LCP text + CTA paint without waiting for it.
const Spline = dynamic(() => import("@splinetool/react-spline"), {
  ssr: false,
  loading: () => <EmberFallback />,
});

const SCENE_URL =
  "https://prod.spline.design/aA0kuGTPZATnwaaI/scene.splinecode";

// Aggressively strip Spline's injected watermark from the DOM. The CSS rule
// alone misses it because the runtime mounts the badge with hashed class names
// after onLoad fires.
function nukeWatermarks() {
  if (typeof document === "undefined") return;
  const selectors = [
    'a[href*="spline.design"]',
    'a[href*="spline.app"]',
    'a[href*="splinedesign"]',
    '[class*="watermark" i]',
    '[class*="spline-logo" i]',
    '[id*="spline-watermark" i]',
  ];
  document.querySelectorAll(selectors.join(",")).forEach((el) => el.remove());
}

// ─── Spline canvas — no parent transforms, stays crisp ─────────────────────

export function SplineScene() {
  const [ready, setReady] = useState(false);

  const handleLoad = () => {
    setReady(true);
    nukeWatermarks();
    setTimeout(nukeWatermarks, 800);
  };

  return (
    <div className="absolute inset-0">
      {!ready && <EmberFallback />}
      <Spline
        scene={SCENE_URL}
        onLoad={handleLoad}
        style={{
          width: "100%",
          height: "100%",
          // canvas is purely decorative — let wheel/touch events scroll the page
          pointerEvents: "none",
        }}
      />
    </div>
  );
}
```

- [ ] **Step 3: Create the persistent desktop background**

Create `components/PersistentSplineBackground.tsx`:

```tsx
"use client";

import { usePathname } from "next/navigation";
import { useIsDesktop } from "@/lib/useIsDesktop";
import { SplineScene, SplineErrorBoundary, EmberFallback } from "./SplineScene";

// Desktop-only persistent hero background. Mounted once in the root layout and
// never unmounted, so the Spline scene's WebGL context stays warm — returning
// to "/" is instant with zero re-init. On non-home routes it's hidden (opacity
// 0) but kept mounted. On mobile this renders nothing; `Hero` renders the scene
// per-page there, preserving today's behavior and avoiding a long-lived WebGL
// context on memory-constrained phones.
export default function PersistentSplineBackground() {
  const pathname = usePathname() || "/";
  const isDesktop = useIsDesktop();
  const onHome = pathname === "/";

  if (isDesktop !== true) return null;

  return (
    <div
      aria-hidden
      className="fixed inset-0 z-0 pointer-events-none transition-opacity duration-300"
      style={{ opacity: onHome ? 1 : 0 }}
    >
      <SplineErrorBoundary fallback={<EmberFallback />}>
        <SplineScene />
      </SplineErrorBoundary>
    </div>
  );
}
```

- [ ] **Step 4: Rewrite `Hero` as foreground + mobile-only background + `ln` eyebrow**

Replace the **entire** contents of `components/Hero.tsx` with:

```tsx
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useIsDesktop } from "@/lib/useIsDesktop";
import { SplineScene, SplineErrorBoundary, EmberFallback } from "./SplineScene";

// ─── Hero ──────────────────────────────────────────────────────────────────
//
// Background ownership depends on viewport:
//   - desktop (isDesktop === true): the persistent layer in the root layout
//     provides the Spline scene. We render NO canvas here (avoids a second
//     WebGL context) and keep the section transparent so the fixed background
//     shows through.
//   - mobile (false): render the scene per-page here, as before.
//   - unknown (null, pre-mount): a neutral ember fallback.
export default function Hero() {
  const isDesktop = useIsDesktop();

  return (
    <section className="relative w-full h-dvh min-h-[640px] sm:min-h-[760px] overflow-hidden bg-ink md:bg-transparent">
      {isDesktop === false && (
        <div className="absolute inset-0">
          <SplineErrorBoundary fallback={<EmberFallback />}>
            <SplineScene />
          </SplineErrorBoundary>
        </div>
      )}
      {isDesktop === null && (
        <div className="absolute inset-0">
          <EmberFallback />
        </div>
      )}

      {/* Vignette + bottom fade for legibility */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at 20% 60%, rgba(0,0,0,0.6) 0%, transparent 50%), linear-gradient(to bottom, transparent 60%, rgba(0,0,0,0.9) 100%)",
        }}
      />

      {/* Overlay copy — bottom-left, minimal, matches reference */}
      <div className="absolute inset-0 flex flex-col justify-end pointer-events-none">
        <div className="max-w-7xl w-full mx-auto px-6 sm:px-10 pb-20 sm:pb-28">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, delay: 0.6, ease: "easeOut" }}
            className="max-w-xl pointer-events-auto"
          >
            <p className="text-ember text-[11px] font-medium tracking-[0.3em] uppercase mb-5">
              ln — defined for x &gt; 0
            </p>

            <h1 className="text-white text-4xl sm:text-5xl lg:text-6xl font-light leading-[1.05] tracking-tight mb-6">
              Engineering<br />
              the future,<br />
              <span className="italic font-light text-white/70">
                line by line.
              </span>
            </h1>

            <p className="text-white/50 text-sm sm:text-base font-light leading-relaxed max-w-md mb-8">
              We design and build custom software, web apps, and SaaS products
              with the obsession of craftsmen and the precision of engineers.
            </p>

            <div className="flex items-center gap-6">
              <Link
                href="/contact"
                className="group inline-flex items-center gap-2 px-6 py-3 bg-white text-black rounded-full text-sm font-medium hover:bg-ember hover:text-white transition-all"
              >
                Start a project
                <ArrowUpRight
                  size={15}
                  className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                />
              </Link>
              <Link
                href="/templates"
                className="inline-flex items-center min-h-11 px-2 text-white/70 hover:text-white text-sm font-light underline-offset-4 hover:underline transition-colors"
              >
                Explore templates
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Scroll hint */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4, duration: 1 }}
        className="absolute bottom-6 right-6 sm:right-10 text-white/40 text-[10px] tracking-[0.3em] uppercase rotate-90 origin-bottom-right z-10"
      >
        Scroll
      </motion.div>

      {/* Safety mask: covers the bottom-right corner where Spline mounts its
          watermark on mobile. Solid at the corner, soft fade outward. */}
      <div
        className="absolute bottom-0 right-0 w-[280px] h-20 z-20 pointer-events-none"
        style={{
          background:
            "linear-gradient(to top left, #000 0%, #000 30%, rgba(0,0,0,0.7) 60%, transparent 100%)",
        }}
      />
    </section>
  );
}
```

- [ ] **Step 5: Mount the persistent background + raise content above it in the layout**

In `app/layout.tsx`, add the import alongside the others:

```tsx
import PersistentSplineBackground from "@/components/PersistentSplineBackground";
```

Then change the `<body>` contents from:

```tsx
      <body className="min-h-dvh bg-ink text-white grain overflow-x-hidden">
        <LoadingScreen />
        {/* Navbar lives in the root layout so it persists across route
            changes — putting it inside <PageTransition> caused it to
            unmount/re-animate on every navigation. */}
        <Navbar />
        <PageTransition>{children}</PageTransition>
        <Analytics />
      </body>
```
to:
```tsx
      <body className="min-h-dvh bg-ink text-white grain overflow-x-hidden">
        <LoadingScreen />
        {/* Persistent hero background (desktop only). Mounted once here so the
            Spline scene stays warm across navigation — returning home is
            instant. Sits at z-0 behind the z-10 content wrapper below. */}
        <PersistentSplineBackground />
        {/* Navbar lives in the root layout so it persists across route
            changes — putting it inside <PageTransition> caused it to
            unmount/re-animate on every navigation. */}
        <Navbar />
        <div className="relative z-10">
          <PageTransition>{children}</PageTransition>
        </div>
        <Analytics />
      </body>
```

(The Navbar stays at its own `z-50`, above both layers. The home page's `Hero` is now `md:bg-transparent`, so on desktop the fixed z-0 scene shows through the hero viewport; the solid `bg-ink` sections below scroll up and cover it.)

- [ ] **Step 6: Lint + build**

Run: `npm run lint`
Expected: clean. In particular confirm `Hero.tsx` no longer imports `Component`/`dynamic`/`useState` (they moved to `SplineScene.tsx`) — no unused-import errors.

Run: `npm run build`
Expected: `✓ Compiled successfully`, no type errors.

- [ ] **Step 7: Manual verification — the core acceptance test**

`npm run dev`, then:

**Desktop (browser at ≥ 768px wide):**
1. Load `/` — the 3D scene appears in the hero (after the ~1.5 s loader).
2. Click **Work** (or any nav item) to go to a sub-page, then click the **`ln`** wordmark to return home.
3. **Expected:** the 3D scene is *already there* on return — no ember-glow flash, no reload, instant. (This is the whole point of the task.)

**Mobile (devtools device mode / narrow viewport, reload at that width):**
4. Load `/` — the 3D scene still renders in the hero as before.
5. **Expected:** mobile behavior is unchanged from `main`; the scene is per-page (it may re-init on home navigation on mobile — that's the intended, preserved behavior).

Also confirm the hero eyebrow now reads **`ln — defined for x > 0`**.

- [ ] **Step 8: Commit**

```bash
git add lib/useIsDesktop.ts components/SplineScene.tsx components/PersistentSplineBackground.tsx components/Hero.tsx app/layout.tsx
git commit -m "perf: persist Spline hero background across navigation on desktop"
```

---

## Task 7: Final verification & cleanup

**Files:** none (verification only)

- [ ] **Step 1: Full brand sweep**

Run: `rg -n "LARPN" app components lib`
Expected remaining matches are ONLY: code comments in `components/BrandList.tsx` and `components/PyramidAnimation.tsx`. No user-facing string and no metadata should contain `LARPN`. (`/larpn.jpg` and `larpn_*` keys are intentional and don't match this pattern.)

- [ ] **Step 2: Old email is gone**

Run: `rg -n "o\.18hamdan@outlook\.com" app components lib`
Expected: **no matches.**

- [ ] **Step 3: Themed lines present**

Run: `rg -n "We turn products into sums|ln\(1\) = 0|defined for x" app components`
Expected: the footer tagline, the loader line, and the hero eyebrow each appear once.

- [ ] **Step 4: Phone present**

Run: `rg -n "tel:\+15714987499" app components`
Expected: matches in `Footer.tsx` and `app/contact/page.tsx`.

- [ ] **Step 5: Lint + production build (final gate)**

Run: `npm run lint` → Expected: clean.
Run: `npm run build` → Expected: `✓ Compiled successfully` with all routes built.

- [ ] **Step 6: Manual smoke test**

`npm run dev` and walk the acceptance list from spec §7:
- wordmark reads `ln.` in navbar/footer/loader; giant footer watermark is `ln`
- hero `<h1>` and footer "Engineered in the dark." are unchanged
- desktop home-return shows no Spline reload; mobile hero unchanged
- navigation has no exit "freeze"
- phone `tel:` link present in footer + contact; email shows `info@larpn.dev` everywhere

- [ ] **Step 7: Final commit (if any cleanup was needed)**

```bash
git add -A
git commit -m "chore: final verification for LN Technologies rebrand"
```

(If nothing changed in this task, skip the commit.)

---

## Done

The branch `feat/ln-technologies-rebrand` now contains the full rebrand, the performance pass, the phone number, and the email code changes. Remaining **owner actions** (cannot be done in-repo) are in spec §5.2: set up the Zoho `info@larpn.dev` mailbox, add the DNS records in Vercel, and regenerate + set the `WEB3FORMS_ACCESS_KEY`. Use `superpowers:finishing-a-development-branch` to decide how to integrate (PR vs merge).
