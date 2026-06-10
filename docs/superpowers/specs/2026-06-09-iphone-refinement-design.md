# iPhone Refinement — Design

**Date:** 2026-06-09
**Size:** Medium
**Status:** Approved for planning

## Goal

Make the site feel native, fit, and lightweight on Mobile Safari (iPhone,
standard + Pro widths): cut page weight, kill horizontal scroll, shrink
oversized media, drop hover-only flourishes in favor of static fully-visible
content, and add iOS home-screen polish.

## Scope decisions (confirmed with owner)

- **Mobile-first, with two trims also applied to desktop.** Default target is
  `≤ 768px` (matches `useIsDesktop()`'s `(min-width: 768px)` query — keep them
  in lockstep, per the existing Hero note).
- **Hover effects: dropped on mobile only.** Desktop keeps its tilt/spotlight.
- **Applied everywhere (mobile + desktop):** the "Familiar with" marquee row cut
  and lighter images.
- **Mobile-only:** deferred Spline, the slim Studio footer, shrunk media,
  disabled decorative motifs, 16px inputs, touch-target padding.

## Workstreams

### A. Weight & load

**A1. Defer the mobile Spline 3D — `components/Hero.tsx`, `components/SplineScene.tsx`**
Today Hero mounts `<SplineScene>` immediately when `isDesktop === false`. Spline
pulls ~600KB of three.js/runtime. Keep it on mobile (owner chose "keep but
defer") but gate the mount:
- Render the `EmberFallback` first paint.
- Mount `<SplineScene>` only after the hero is in view (IntersectionObserver) AND
  the browser is idle (`requestIdleCallback`, with a `setTimeout` fallback).
- Desktop's `PersistentSplineBackground` is untouched.
- Net effect: LCP text/CTA paint without waiting on WebGL; three.js streams in
  after the page is usable.

**A2. Lighter images — template covers + icons**
- Ensure the template covers (`public/t1-pics`…`t4-pics`) and any oversized
  imagery render through `next/image` with accurate `sizes` so a phone never
  downloads desktop-width bitmaps. `next.config.ts` already emits AVIF→WebP and
  caches optimized images — the work is making every heavy image *use* the
  pipeline and declare correct responsive widths.
- Audit `templates/`, `services/`, and `about/` for raw `<img>` tags or fixed
  large dimensions; convert/right-size them.

**A3. Skip mobile decorative motion**
- The about-page per-practice motifs (`WebDevMotif`, `SoftwareMotif`,
  `DesignMotif`, `ToolsMotif`) are framer-motion/CSS animation loops that are
  visually demoted on mobile anyway. Don't run them on touch (render null on
  `≤768px`), so phones skip the animation work.

### B. Layout & fit

**B1. Eliminate horizontal scroll**
- Audit at 360 / 390 / 393 / 430px. Known suspects:
  - `LogoTimeline` edge fades (`w-32`) and absolutely-positioned scrolling pills.
  - About-page watermark number `text-[110px]` (`-right-2`).
  - Footer oversized wordmark `text-[20vw]` (home only).
- Contain each (clamp widths, `overflow-x` boundaries, smaller mobile values).
  `body` already has `overflow-x-hidden`; the goal is no element that *needs* to
  overflow, so nothing is silently clipped.

**B2. Shrink oversized media on mobile**
- Reduce the mobile render size of template covers, service icons, and the giant
  practice watermark numbers — the owner's "way too big" note. Use responsive
  Tailwind sizing (smaller base, larger at `sm:`/`md:`).

### C. Touch & native polish

**C1. Drop hover effects on mobile → static, fully-visible cards**
- `app/about/page.tsx` `PracticeCard`: disable the mouse-tracked 3D tilt
  (`rotateX/rotateY` springs), the `group-hover` spotlight, and the hover-only
  top-edge glow on touch. Render cards flat and fully legible. Any content that
  was revealed only on hover is shown by default.
- Nav/link underline hover states stay — they reveal nothing hidden.
- Detection: use a `(hover: none)` / `(pointer: coarse)` media query (or the
  existing `useIsDesktop`) rather than width alone where pointer capability is
  the real signal.

**C2. 44×44 minimum touch targets**
- Audit all links/buttons. The hamburger (`w-11 h-11`) and several CTAs already
  comply; the at-risk ones are inline text links (footer links, "Explore
  templates", privacy/terms). Add padding / `min-h-11` without changing the
  visual weight.

**C3. 16px minimum form inputs — `components/ContactForm.tsx`**
- Ensure every `<input>`/`<textarea>`/`<select>` renders at ≥16px font on
  mobile so Safari does not auto-zoom on focus. Audit current sizes and bump any
  below 16px.

**C4. Add-to-home-screen — `app/layout.tsx` (+ icon asset)**
- Add `appleWebApp` to `metadata` (`title: "LN Technologies"`,
  `statusBarStyle: "black-translucent"`, `capable: true`).
- Add a real 180×180 apple-touch-icon (Next `app/apple-icon` convention or a
  static `public` asset) instead of pointing `icons.apple` at the full
  `larpn.jpg`. `viewport.themeColor` (`#000000`) and `viewportFit: "cover"` are
  already set — keep them.

### D. Section trims

**D1. "Familiar with" marquee: 3 → 2 rows — `components/TechStack.tsx`**
- The compact variant uses `makeItems(compact ? 3 : 5)`; change the compact
  branch to **2** rows. Applies on mobile + desktop (only the about page uses
  `compact`). Adjust the compact `height` so two rows are well-proportioned.

**D2. Slim Studio footer on mobile — `app/about/page.tsx` / `components/Footer.tsx`**
- On `≤768px`, the Studio page shows a minimal footer: `© 2026 LN Technologies
  · Privacy · Terms` only — drop the link columns, socials strip, and
  "Engineered in the dark." Desktop keeps the full footer.
- Implement via a `variant`/`slim` prop on `Footer` (preferred — keeps one
  component) or a responsive render in the about page. The slim row must keep
  the existing `env(safe-area-inset-bottom)` padding so it clears the iPhone
  home indicator.

## Non-goals

- No redesign of desktop hover interactions (kept as-is).
- No change to the contact backend, routing, or content.
- Not replacing Spline with a static poster (owner chose defer, not replace).

## Verification

- **No horizontal scroll** at 360/390/393/430px (DevTools device emulation):
  `document.scrollingElement.scrollWidth === clientWidth`.
- **Tap targets:** spot-check every interactive element ≥ 44×44 (DevTools a11y /
  manual).
- **No input zoom:** focus each contact field on an iPhone/emulator — viewport
  must not zoom.
- **Weight drop:** Lighthouse mobile + Network panel before/after — confirm the
  hero is interactive before three.js loads, and total transferred bytes fall.
- **Home screen:** "Add to Home Screen" shows the LN icon and a black-translucent
  status bar.
- **Visual:** Studio page on mobile shows a 2-row marquee + slim footer; practice
  cards are static and fully readable; no clipped media.
