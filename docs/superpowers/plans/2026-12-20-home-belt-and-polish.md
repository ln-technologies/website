# Home Specialties belt + site polish Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Smoother black 3D hero, a 4-plate Specialties belt replacing the home "Menu", and the owner's listed clean-ups on home, /about and /contact.

**Architecture:** The owner's pasted conveyor component is split into a dependency-free geometry module (testable with Node's runner) and a React component in `components/ui/`, stripped of prices/buttons/photos and themed with site colours. A home section feeds it the 4 specialties. Everything else is edits to existing components.

**Tech Stack:** Next.js 16.2 (App Router, Turbopack), React 19, Tailwind v4, lucide-react, @splinetool/react-spline, Node test runner.

**Spec:** `docs/superpowers/specs/2026-12-20-home-belt-and-polish-design.md`

## Global Constraints

- Site palette only: `bg-ink` #000, ember `#ff6b1a`, ember-soft `#ff8a3d`; no shadcn tokens (`bg-card`, `chart-*`, `border-border`) — they don't exist here.
- Belt card on click: **no buttons** (no add, no close). Close = click outside or Esc.
- Belt: exactly the 4 specialties from `components/specialties/data.ts`, in that order; no pause/prev/next controls.
- Run tools via `node_modules/.bin/…` / `node node_modules/typescript/bin/tsc` — never `npx`.
- Honour `prefers-reduced-motion` (the pasted component already does; keep it).

## Review Focus

- 4 plates on a narrow phone (≤ 400px): belt must fit the width with no sideways scroll — checked in-browser in Task 6.
- Opening the card locks page scroll; closing must restore it (Esc and outside click) — checked in-browser in Task 6.
- Spline load failure must still show the ember fallback, not a black void — fallback stays visible until `onLoad`.
- Rapid clicks on /about's switcher while the (now faster) wave runs must still land on the right page — existing `planSwap` tests keep passing.
- Contact page with the form open must still push the footer below, not overlap — checked in-browser in Task 6.

---

### Task 1: Hero — load now, fade in, black backdrop

**Files:** Modify `components/SplineScene.tsx`, `components/Hero.tsx`

- [ ] In `SplineScene`, `handleLoad(app: Application)` calls `app.setBackgroundColor("#000000")` before marking ready.
- [ ] Keep `<EmberFallback />` underneath; wrap `<Spline>` in a div with `opacity: ready ? 1 : 0` and `transition: opacity 700ms ease-out`, so the scene fades in over the fallback; fade the fallback out the same way.
- [ ] In `Hero`, drop the `requestIdleCallback` deferral: mobile mounts `<SplineScene />` as soon as `isDesktop === false` (remove `splineReady` state + effect).
- [ ] Verify: `node node_modules/typescript/bin/tsc --noEmit` → exit 0.

### Task 2: Belt geometry module + tests

**Files:** Create `components/ui/belt-geometry.ts`, `tests/belt-geometry.test.mjs`

**Interfaces — Produces:** `type Geo`, `type Point`, `makeGeo(width:number, n:number, d:number, kb:number, spacing:number): Geo`, `halfSpan(g:Geo): number`, `along(g:Geo,u:number): Point`, `project(g:Geo,x:number,z:number): {x,y,k}`, `edgePath(g,offset): string`, `slatPath(g,offset,shift): string`, `pose(g,offset,i)`, `centerOf(g,offset): number`, `clamp(v,min,max)`, constants `TILT, LIFT_Y, LIFT_SCALE, BACK_SHADE` — moved verbatim from the paste, except `SPACING` becomes the `spacing` parameter.

- [ ] Write tests: `makeGeo(1000, 4, 100, 0.68, 1.35).s === 0` (turntable) and `makeGeo(1000, 4, 100, 0.68, 2.4).s > 0` (real straights); `centerOf` always returns an integer in `[0, n)` for offsets `-5000…5000`; `along(g, 0)` and `along(g, g.l)` are the same point.
- [ ] Run `npm test` → new tests fail (module missing).
- [ ] Move the geometry from the paste into the module.
- [ ] Run `npm test` → all pass.

### Task 3: `SpecialtyBelt` component + home section

**Files:** Create `components/ui/specialty-belt.tsx`, `components/HomeSpecialties.tsx`; modify `app/page.tsx`; delete `components/Menu.tsx` and the `menu-marquee` CSS in `app/globals.css`.

**Interfaces — Consumes:** Task 2 exports. **Produces:** `type BeltItem = { id: string; name: string; description: string; icon: LucideIcon; accent: string }`, `SpecialtyBelt({ items, caption, speed?, spacing?, autoplay?, interval?, className? })`.

- [ ] Adapt the paste: plates render a dark radial disc + `accent` ring + centred icon instead of `<img>`; chip shows name only; no legend, no controls row, no header/action slots (section owns its header); dialog shows figure + `01 / 04` + name + description, no buttons; dialog container gets `tabIndex={-1}` and focus so Esc works; closes on backdrop click/Esc.
- [ ] Theme with site colours (belt `#141414`, side `#0b0b0b`, rails `rgba(255,255,255,.14)`, island `#0d0d0d`); default `spacing` 2.4 for ≤ 5 items, 1.35 otherwise.
- [ ] `HomeSpecialties`: kicker `▸ Specialties`, two-line heading, belt with the 4 specialties (names from `SPECIALTIES`), autoplay on, caption "Hover to stop the belt, drag to spin it, click one to read more."
- [ ] `app/page.tsx`: `<Menu />` → `<HomeSpecialties />`; delete `Menu.tsx` + `menu-marquee` CSS.
- [ ] Verify tsc exit 0; `node_modules/.bin/eslint components/ui components/HomeSpecialties.tsx` clean.

### Task 4: Tighter "Build with us"

**Files:** Modify `components/CTA.tsx`

- [ ] Section `py-32 sm:py-44` → `py-20 sm:py-24`; kicker `mb-8`→`mb-5`; heading `lg:text-7xl` dropped, `mb-10`→`mb-6`; paragraph `mb-12`→`mb-8`; email line `mt-10`→`mt-6`; glow `h-[500px]`→`h-[360px]`.

### Task 5: /about and /contact clean-ups

**Files:** Modify `components/specialties/web/WebDevSpecialty.tsx`, `components/specialties/SpecialtyShell.tsx`, `components/specialties/data.ts`, `app/about/page.tsx`, `app/contact/page.tsx`; delete `components/specialties/web/addons.ts`.

- [ ] WebDev: remove the `below` block and `ADDONS` import; delete `addons.ts`.
- [ ] Shell: remove the `/contact` "cta" `<Link>`; Next button stays right-aligned (`justify-end`). Remove `cta` from `Specialty` type + data.
- [ ] About: remove `TechStack` import + usage; `TileTransition` → `duration={220}`, `labelMs={380}`, `color="#120904"`, `className="[--label:#ff8a3d]"`.
- [ ] Contact: delete the "Mini section" block and its now-unused imports; render `<Footer />` after `</main>`.
- [ ] Verify `npm test` all pass, tsc exit 0.

### Task 6: Whole-site verification + commit

- [ ] `node_modules/.bin/next build` → succeeds.
- [ ] In Chrome at 127.0.0.1:3000: hero fades in on black; belt shows 4 plates, fits the width, hover lifts, click opens card with no buttons, Esc/outside click closes and page scrolls again; CTA tighter; /about has no add-ons, no "Start a…", no "Familiar with", wave fast + dark; /contact footer at bottom with form open and closed.
- [ ] Commit (no push unless the owner asks).
