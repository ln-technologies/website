# iPhone Refinement Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the site feel native, fit, and lightweight on Mobile Safari — defer the heaviest JS, cut image weight, drop hover-only motion for static cards, trim sections, and add iOS home-screen polish.

**Architecture:** Targeted edits across nine files. Mobile is gated with the existing `useIsDesktop()` hook (`(min-width: 768px)`); only the marquee row-cut touches desktop. No new dependencies. Verification is lint, production build, and Chrome DevTools mobile emulation (the project has no unit-test runner).

**Tech Stack:** Next.js 16, React 19, Tailwind CSS 4, framer-motion, `@splinetool/react-spline` (three.js), `next/image`, `next/og`.

**Spec:** `docs/superpowers/specs/2026-06-09-iphone-refinement-design.md`

> **Mobile detection:** `import { useIsDesktop } from "@/lib/useIsDesktop";` returns `true` (≥768px), `false` (<768px), or `null` (pre-mount). "Mobile" = `isDesktop === false`. Keep any width literals in lockstep with this 768px threshold.

> **Testing note:** `package.json` scripts are `dev`/`build`/`start`/`lint` — no Jest/Playwright. Each task verifies with `npm run lint` and a visual/DevTools check; a full `npm run build` runs in the final task. Use the `chrome-devtools-mcp:chrome-devtools` skill for the emulation checks.

---

### Task 1: Reduce "Familiar with" marquee to 2 rows

**Files:**
- Modify: `components/TechStack.tsx:118` and `:151`

Applies on mobile **and** desktop (the owner's "simplify desktop too"). Only the
Studio page uses the `compact` variant.

- [ ] **Step 1: Cut compact rows 3 → 2**

In `components/TechStack.tsx`, find:
```tsx
  const items = makeItems(compact ? 3 : 5);
```
Replace with:
```tsx
  const items = makeItems(compact ? 2 : 5);
```

- [ ] **Step 2: Right-size the compact height for two rows**

In the same file, find:
```tsx
        height={compact ? "h-[260px] sm:h-[380px]" : "h-[420px] sm:h-[640px]"}
```
Replace with:
```tsx
        height={compact ? "h-[180px] sm:h-[260px]" : "h-[420px] sm:h-[640px]"}
```

- [ ] **Step 3: Lint**

Run: `npm run lint`
Expected: PASS.

- [ ] **Step 4: Visual check**

`npm run dev`, open `/about`. The "Familiar with" band shows exactly **2**
scrolling rows, vertically centered with no large empty gap.

- [ ] **Step 5: Commit**

```bash
git add components/TechStack.tsx
git commit -m "feat(mobile): cut Familiar-with marquee to 2 rows"
```

---

### Task 2: Slim footer on the Studio page (mobile only)

**Files:**
- Modify: `components/Footer.tsx`
- Modify: `app/about/page.tsx:576`

On `<768px` the Studio page footer collapses to just `© 2026 LN Technologies ·
Privacy · Terms`. Desktop keeps the full footer. Pure-CSS toggle (no JS, no
layout shift).

- [ ] **Step 1: Import `cn` in Footer**

In `components/Footer.tsx`, find:
```tsx
import Link from "next/link";
import SocialsStrip from "./Socials";
```
Replace with:
```tsx
import Link from "next/link";
import SocialsStrip from "./Socials";
import { cn } from "@/lib/utils";
```

- [ ] **Step 2: Add the `mobileSlim` prop**

In `components/Footer.tsx`, find:
```tsx
export default function Footer({
  showWordmark = false,
}: {
  /** Render the oversized ln watermark below the footer. Used only on home. */
  showWordmark?: boolean;
} = {}) {
```
Replace with:
```tsx
export default function Footer({
  showWordmark = false,
  mobileSlim = false,
}: {
  /** Render the oversized ln watermark below the footer. Used only on home. */
  showWordmark?: boolean;
  /** Below md, collapse to just the © + Privacy/Terms row. Used on /about. */
  mobileSlim?: boolean;
} = {}) {
```

- [ ] **Step 3: Hide the top section below md when slim**

In `components/Footer.tsx`, find:
```tsx
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-12 pb-16 border-b border-white/10">
```
Replace with:
```tsx
        <div
          className={cn(
            "grid-cols-1 sm:grid-cols-12 gap-12 pb-16 border-b border-white/10",
            mobileSlim ? "hidden md:grid" : "grid"
          )}
        >
```

- [ ] **Step 4: Hide the "Engineered in the dark" tagline below md when slim**

In `components/Footer.tsx`, find:
```tsx
          <p className="text-white/30 text-xs font-light tracking-[0.25em] uppercase">
            Engineered in the dark.
          </p>
```
Replace with:
```tsx
          <p
            className={cn(
              "text-white/30 text-xs font-light tracking-[0.25em] uppercase",
              mobileSlim && "hidden md:block"
            )}
          >
            Engineered in the dark.
          </p>
```

- [ ] **Step 5: Pass the prop from the Studio page**

In `app/about/page.tsx`, find:
```tsx
      <Footer />
```
Replace with:
```tsx
      <Footer mobileSlim />
```

- [ ] **Step 6: Lint**

Run: `npm run lint`
Expected: PASS.

- [ ] **Step 7: Visual check**

`/about` at 390px width: footer shows only `© 2026 LN Technologies · Privacy ·
Terms` (no link columns, no socials, no "Engineered in the dark"). At ≥768px the
full footer returns. Other pages (`/templates`, home) still show the full footer.

- [ ] **Step 8: Commit**

```bash
git add components/Footer.tsx app/about/page.tsx
git commit -m "feat(mobile): slim Studio-page footer below md"
```

---

### Task 3: Static practice cards on mobile (drop tilt + motif)

**Files:**
- Modify: `app/about/page.tsx`

Disable the mouse-tracked 3D tilt and the per-practice animated motif on touch
so phones skip the animation work and show flat, fully-legible cards. The card
text is always rendered, so nothing is hidden.

- [ ] **Step 1: Import the hook**

In `app/about/page.tsx`, find:
```tsx
import { ArrowLeft, ArrowUpRight } from "lucide-react";
```
Replace with:
```tsx
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { useIsDesktop } from "@/lib/useIsDesktop";
```

- [ ] **Step 2: Add a `tilt` prop to PracticeCard**

In `app/about/page.tsx`, find:
```tsx
function PracticeCard({
  practice,
  index,
  onSelect,
}: {
  practice: Practice;
  index: number;
  onSelect: () => void;
}) {
```
Replace with:
```tsx
function PracticeCard({
  practice,
  index,
  onSelect,
  tilt,
}: {
  practice: Practice;
  index: number;
  onSelect: () => void;
  /** Desktop only: enable 3D tilt, mouse spotlight, and the animated motif. */
  tilt: boolean;
}) {
```

- [ ] **Step 3: Gate the mouse handlers**

In `app/about/page.tsx`, find:
```tsx
      onClick={onSelect}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
```
Replace with:
```tsx
      onClick={onSelect}
      onMouseMove={tilt ? onMouseMove : undefined}
      onMouseLeave={tilt ? onMouseLeave : undefined}
```

- [ ] **Step 4: Gate the animated motif**

In `app/about/page.tsx`, find:
```tsx
      {/* per-practice animated motif */}
      <PracticeMotif index={index} />
```
Replace with:
```tsx
      {/* per-practice animated motif — desktop only (skip animation on touch) */}
      {tilt && <PracticeMotif index={index} />}
```

- [ ] **Step 5: Pass `tilt` from the grid**

In `app/about/page.tsx`, inside `StudioPageInner`, find:
```tsx
function StudioPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
```
Replace with:
```tsx
function StudioPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isDesktop = useIsDesktop();
```

Then find:
```tsx
                  {practices.map((p, i) => (
                    <PracticeCard
                      key={p.id}
                      practice={p}
                      index={i}
                      onSelect={() => openPractice(i)}
                    />
                  ))}
```
Replace with:
```tsx
                  {practices.map((p, i) => (
                    <PracticeCard
                      key={p.id}
                      practice={p}
                      index={i}
                      tilt={isDesktop === true}
                      onSelect={() => openPractice(i)}
                    />
                  ))}
```

- [ ] **Step 6: Lint**

Run: `npm run lint`
Expected: PASS (note: `useMotionValue`/`useSpring`/`useTransform` are still
called unconditionally inside `PracticeCard`, so hook order is stable).

- [ ] **Step 7: Visual check**

`/about` at 390px: cards are flat, no orbiting/floating motif, no tilt on
touch-drag; all titles and bodies fully visible. At ≥768px the tilt + motif +
spotlight still work.

- [ ] **Step 8: Commit**

```bash
git add app/about/page.tsx
git commit -m "feat(mobile): static practice cards (drop tilt + motif on touch)"
```

---

### Task 4: Defer the mobile Spline 3D until idle

**Files:**
- Modify: `components/Hero.tsx`

Keep the 3D on phones (owner chose "defer, not replace") but don't mount three.js
on first paint. Show the existing `EmberFallback`, then mount `<SplineScene>` once
the browser is idle. Desktop's persistent background is untouched.

- [ ] **Step 1: Add React state imports**

In `components/Hero.tsx`, find:
```tsx
import Link from "next/link";
import { motion } from "framer-motion";
```
Replace with:
```tsx
import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
```

- [ ] **Step 2: Add the idle-gate state + effect**

In `components/Hero.tsx`, find:
```tsx
export default function Hero() {
  const isDesktop = useIsDesktop();

  return (
```
Replace with:
```tsx
export default function Hero() {
  const isDesktop = useIsDesktop();
  // On mobile, defer the ~600KB three.js bundle until the main thread is idle so
  // the LCP text + CTA paint first. Desktop uses the persistent background.
  const [splineReady, setSplineReady] = useState(false);

  useEffect(() => {
    if (isDesktop !== false) return;
    if (window.requestIdleCallback) {
      const handle = window.requestIdleCallback(() => setSplineReady(true), {
        timeout: 2500,
      });
      return () => window.cancelIdleCallback(handle);
    }
    const handle = window.setTimeout(() => setSplineReady(true), 1200);
    return () => window.clearTimeout(handle);
  }, [isDesktop]);

  return (
```

- [ ] **Step 3: Render the fallback until ready**

In `components/Hero.tsx`, find:
```tsx
      {isDesktop === false && (
        <div className="absolute inset-0">
          <SplineErrorBoundary fallback={<EmberFallback />}>
            <SplineScene />
          </SplineErrorBoundary>
        </div>
      )}
```
Replace with:
```tsx
      {isDesktop === false && (
        <div className="absolute inset-0">
          {splineReady ? (
            <SplineErrorBoundary fallback={<EmberFallback />}>
              <SplineScene />
            </SplineErrorBoundary>
          ) : (
            <EmberFallback />
          )}
        </div>
      )}
```

- [ ] **Step 4: Lint**

Run: `npm run lint`
Expected: PASS.

- [ ] **Step 5: DevTools check**

In Chrome DevTools mobile emulation (iPhone, throttled), load `/`. The hero text
and "Start a project" CTA paint with the ember glow first; the Spline scene
swaps in shortly after. Confirm the `*.splinecode` request and three.js chunk
fire **after** first paint (Network panel / Performance trace).

- [ ] **Step 6: Commit**

```bash
git add components/Hero.tsx
git commit -m "perf(mobile): defer Spline 3D until requestIdleCallback"
```

---

### Task 5: Cut template image weight

**Files:**
- Modify: `app/templates/page.tsx`

The cover PNGs are 1.2–2.3 MB sources; `next/image` transcodes them to AVIF/WebP,
but the modal requests four at `quality={95}` and two covers are eagerly
preloaded. Trim both.

- [ ] **Step 1: Preload only the first cover**

In `app/templates/page.tsx`, find:
```tsx
                    priority={i < 2}
```
Replace with:
```tsx
                    priority={i === 0}
```

- [ ] **Step 2: Drop the modal images to default quality**

In `app/templates/page.tsx`, find:
```tsx
                      <Image
                        src={src}
                        alt={`${selected.name} screenshot ${idx + 1}`}
                        fill
                        sizes="(max-width: 640px) 50vw, 600px"
                        quality={95}
                        className="object-cover"
                      />
```
Replace with:
```tsx
                      <Image
                        src={src}
                        alt={`${selected.name} screenshot ${idx + 1}`}
                        fill
                        sizes="(max-width: 640px) 50vw, 600px"
                        quality={70}
                        className="object-cover"
                      />
```

> `next.config.ts` already allowlists qualities `[50, 75, 90]`. Add `70` so the
> optimizer accepts it — next step.

- [ ] **Step 3: Allow quality 70 in next.config**

In `next.config.ts`, find:
```tsx
    qualities: [50, 75, 90],
```
Replace with:
```tsx
    qualities: [50, 70, 75, 90],
```

- [ ] **Step 4: Lint**

Run: `npm run lint`
Expected: PASS.

- [ ] **Step 5: DevTools check**

Mobile emulation, open `/templates`, click a card. In the Network panel the four
modal images are served as AVIF/WebP at ~50–150 KB each (not multi-MB PNG), and
only one cover is preloaded on initial paint.

- [ ] **Step 6: Commit**

```bash
git add app/templates/page.tsx next.config.ts
git commit -m "perf(mobile): lighter template covers + modal images"
```

---

### Task 6: 16px contact textarea (stop iOS auto-zoom)

**Files:**
- Modify: `components/ContactForm.tsx`

The inline name/email inputs inherit 18px (`text-lg`) — already ≥16px and safe.
The optional-note `<textarea>` is `text-sm` (14px), which makes Mobile Safari
auto-zoom on focus. Bump it to 16px on mobile.

- [ ] **Step 1: Raise the textarea to 16px on mobile**

In `components/ContactForm.tsx`, find:
```tsx
                        className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-white text-sm font-light leading-relaxed placeholder:text-white/30 focus:border-ember focus:outline-none transition-colors resize-none"
```
Replace with:
```tsx
                        className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-white text-base sm:text-sm font-light leading-relaxed placeholder:text-white/30 focus:border-ember focus:outline-none transition-colors resize-none"
```

- [ ] **Step 2: Lint**

Run: `npm run lint`
Expected: PASS.

- [ ] **Step 3: DevTools check**

Mobile emulation, `/contact`, expand "want to share more?" and focus the
textarea — the viewport must **not** zoom. The name/email inline fields already
don't zoom (18px). Desktop keeps the smaller `sm:text-sm`.

- [ ] **Step 4: Commit**

```bash
git add components/ContactForm.tsx
git commit -m "fix(mobile): 16px contact textarea to stop iOS focus zoom"
```

---

### Task 7: 44×44 touch targets on footer links

**Files:**
- Modify: `components/Footer.tsx`

Footer column links and the Privacy/Terms links are single text lines (~20px
tall) — below Apple's 44px minimum. Give them a 44px tap height on touch only
(`md:min-h-0` keeps desktop spacing identical).

- [ ] **Step 1: Pad the column links**

In `components/Footer.tsx`, find:
```tsx
                    <Link
                      href={item.href}
                      className="text-white/70 hover:text-ember text-sm font-light transition-colors"
                    >
                      {item.label}
                    </Link>
```
Replace with:
```tsx
                    <Link
                      href={item.href}
                      className="inline-flex items-center min-h-11 md:min-h-0 text-white/70 hover:text-ember text-sm font-light transition-colors"
                    >
                      {item.label}
                    </Link>
```

- [ ] **Step 2: Pad the Privacy link**

In `components/Footer.tsx`, find:
```tsx
            <Link
              href="/privacy"
              className="text-white/40 hover:text-ember text-xs font-light tracking-wider transition-colors"
            >
              Privacy
            </Link>
```
Replace with:
```tsx
            <Link
              href="/privacy"
              className="inline-flex items-center min-h-11 md:min-h-0 text-white/40 hover:text-ember text-xs font-light tracking-wider transition-colors"
            >
              Privacy
            </Link>
```

- [ ] **Step 3: Pad the Terms link**

In `components/Footer.tsx`, find:
```tsx
            <Link
              href="/terms"
              className="text-white/40 hover:text-ember text-xs font-light tracking-wider transition-colors"
            >
              Terms
            </Link>
```
Replace with:
```tsx
            <Link
              href="/terms"
              className="inline-flex items-center min-h-11 md:min-h-0 text-white/40 hover:text-ember text-xs font-light tracking-wider transition-colors"
            >
              Terms
            </Link>
```

- [ ] **Step 4: Lint**

Run: `npm run lint`
Expected: PASS.

- [ ] **Step 5: DevTools check**

Mobile emulation, home/`/templates` footer: each footer link's tap box is ≥44px
tall (DevTools "Inspect" box model). Desktop footer height is visually
unchanged. The full-footer column links sit in a `gap-3` list, so the taller tap
boxes stay comfortably separated.

- [ ] **Step 6: Commit**

```bash
git add components/Footer.tsx
git commit -m "a11y(mobile): 44px tap targets for footer links"
```

---

### Task 8: Add-to-home-screen polish

**Files:**
- Create: `app/apple-icon.tsx`
- Modify: `app/layout.tsx`

Generate a real 180×180 apple-touch-icon from the `ln.` wordmark (instead of
pointing `apple` at the full `larpn.jpg`) and declare the iOS web-app metadata so
"Add to Home Screen" looks like a native app with a black-translucent status bar.

- [ ] **Step 1: Create the generated apple icon**

Create `app/apple-icon.tsx`:
```tsx
import { ImageResponse } from "next/og";

// Next's file convention: this renders the <link rel="apple-touch-icon">.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#0a0a0a",
          color: "#ffffff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 88,
          fontWeight: 600,
          letterSpacing: "-0.04em",
        }}
      >
        ln<span style={{ color: "#ff6b1a" }}>.</span>
      </div>
    ),
    { ...size },
  );
}
```

- [ ] **Step 2: Add `appleWebApp` metadata + drop the jpg apple icon**

In `app/layout.tsx`, find:
```tsx
  icons: {
    icon: "/larpn.jpg",
    shortcut: "/larpn.jpg",
    apple: "/larpn.jpg",
  },
};
```
Replace with:
```tsx
  icons: {
    icon: "/larpn.jpg",
    shortcut: "/larpn.jpg",
    // `apple` intentionally omitted — app/apple-icon.tsx supplies the
    // apple-touch-icon via Next's file convention.
  },
  appleWebApp: {
    capable: true,
    title: "LN Technologies",
    statusBarStyle: "black-translucent",
  },
};
```

- [ ] **Step 3: Lint**

Run: `npm run lint`
Expected: PASS.

- [ ] **Step 4: Verify the icon + meta render**

`npm run dev`, then:
- Open `http://localhost:3000/apple-icon` — a 180×180 black tile with `ln.`
  (ember dot) renders.
- View source on `/`: confirm `<link rel="apple-touch-icon" .../>`,
  `<meta name="apple-mobile-web-app-capable" content="yes">`,
  `<meta name="apple-mobile-web-app-title" content="LN Technologies">`, and
  `<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">`.

- [ ] **Step 5: Commit**

```bash
git add app/apple-icon.tsx app/layout.tsx
git commit -m "feat: iOS add-to-home-screen icon + web-app metadata"
```

---

### Task 9: Full verification sweep

**Files:** none (verification only)

- [ ] **Step 1: Production build**

Run: `npm run build`
Expected: build succeeds, no type errors. Confirms `app/apple-icon.tsx`
(`next/og`), the Footer prop, and the Hero idle-gate all compile.

- [ ] **Step 2: No horizontal scroll**

In Chrome DevTools, emulate iPhone widths 360 / 390 / 393 / 430px and visit `/`,
`/about`, `/services`, `/templates`, `/contact`. In the console run:
```js
document.scrollingElement.scrollWidth === document.scrollingElement.clientWidth
```
Expected: `true` on every page. If any page is `false`, find the overflowing node
(`[...document.querySelectorAll('*')].filter(el => el.scrollWidth > document.documentElement.clientWidth)`)
and clamp its width / add `overflow-x` containment on that specific element.

- [ ] **Step 3: Tap targets + no input zoom**

- Spot-check footer links, nav, and CTAs are ≥44×44 (DevTools box model).
- `/contact`: focus name, email, and the notes textarea — viewport does not zoom.

- [ ] **Step 4: Weight + LCP**

Run a Lighthouse **mobile** audit on `/` (DevTools or the `lighthouse_audit`
tool). Confirm versus a pre-change baseline: total transferred bytes drop and the
hero is interactive before the three.js chunk loads.

- [ ] **Step 5: Visual confirmation**

At 390px: `/about` shows a 2-row marquee + slim footer with static cards;
`/templates` modal images are crisp but light; nothing is clipped or oversized.

- [ ] **Step 6: Final commit (if any overflow fixes were needed)**

```bash
git add -A
git commit -m "fix(mobile): contain horizontal overflow found in verification"
```
(Skip if Step 2 was clean on all pages.)

---

## Self-Review

- **Spec coverage:**
  - A1 defer Spline → Task 4. A2 lighter images → Task 5. A3 skip mobile motion →
    Task 3 (motif gated).
  - B1 no h-scroll → Task 9 Step 2. B2 shrink media → Task 5 (+ Task 9 Step 5
    visual sweep).
  - C1 static cards → Task 3. C2 44px targets → Task 7 (+ Task 9 Step 3). C3 16px
    inputs → Task 6. C4 home-screen → Task 8.
  - D1 marquee 2 rows → Task 1. D2 slim Studio footer → Task 2.
- **Placeholders:** none — every code step shows exact find/replace. Task 9 Step 2
  is genuine verification with a concrete fix recipe, not a TODO.
- **Type/name consistency:** `mobileSlim` prop (Task 2) and `tilt` prop (Task 3)
  are defined and passed consistently; `cn` imported before use; `qualities`
  array includes `70` (Task 5 Step 3) to match `quality={70}` (Step 2);
  `useIsDesktop` imported where used (Tasks 3, and already present in Hero).
- **Scope:** only Task 1 (marquee) touches desktop, per "simplify desktop too."
  All other changes gate on `isDesktop === false` or `md:` breakpoints, leaving
  desktop intact.
