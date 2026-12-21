# Specialties Page Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the 2×2 practice grid on `/about` with four interactive specialty pages (Web development, Agentic workflows, Application development, Custom software) switched by an ember tile-wave transition.

**Architecture:** One client page holds the visible specialty index in state, mirrored to `?p=1..4` with `history.pushState`. A portalled `TileTransition` overlay covers the screen, the page swaps specialty under it (`flushSync`), then uncovers. Each specialty is a lazily loaded component rendered inside a shared `SpecialtyShell`; all demo logic that can be pure lives in dependency-free `.ts` modules tested with Node's built-in test runner.

**Tech Stack:** Next.js 16.2.6 (App Router), React 19.2, TypeScript 5, Tailwind v4 (`@theme` tokens in `app/globals.css`), framer-motion 12, three 0.184, lucide-react 1.16, Node 24 (`node --test`, native TS type stripping).

**Spec:** `docs/superpowers/specs/2026-12-20-specialties-redesign-design.md`

## Global Constraints

- Font: Geist only (`var(--font-sans)`); never load Google Fonts (CSP `font-src 'self' data:`).
- Site colours only from existing tokens: `ink #000000`, `ink-elev #131313`, `line rgba(255,255,255,.08)`, `ember #ff6b1a`, `ember-soft #ff8a3d`, `copy rgba(255,255,255,.65)`. Demo previews may use their own palettes.
- Titles use `.page-title`, body `.page-copy`; control labels sentence case; at most one `.page-kicker` per page.
- No microphone use (Permissions-Policy blocks it). Speech output via `window.speechSynthesis` only, off by default.
- Navbar stays in `app/layout.tsx`; do not touch `PageTransition`, Navbar, Footer, globals except where a task says so.
- Honour `prefers-reduced-motion` in every animation you add (framer `MotionConfig reducedMotion="user"` already wraps pages; rAF/three loops must render one static frame).
- Lint rule `react-hooks/set-state-in-effect` is on; suppress only with the codebase's pattern: `// eslint-disable-next-line react-hooks/set-state-in-effect -- <reason>`.
- Pure modules tested by Node (`*.ts` under `components/specialties/**` named in tasks) must import nothing and use only erasable TS syntax (no `enum`, no parameter properties).
- Text inputs that may be focused on iPhone use `text-base` (16px) to avoid focus zoom.
- Do **not** commit: the owner has not asked for commits, and this branch carries unrelated uncommitted work. Only touch files listed in tasks.
- Every task ends green on: `npx tsc --noEmit`, `npx eslint app components`, `npm test`.

## Review Focus

1. **Switching while a wave is already running** (double-click, or back button mid-wave): the request is dropped by the busy guard; when the wave ends the shown specialty must match the URL. → Task 1, Step 7 browser check.
2. **Empty, very long, or emoji names** in the site builder, agent name and app name: no layout break, sensible fallback text. → Task 2 `domainFromName` tests + Step 8; Task 3 empty-name test; Task 4 Step 6.
3. **Leaving a demo mid-action** (switching specialty during a test call, toggling sound off mid-line): speech and timers stop immediately. → Task 3, Step 7.
4. **Large paste into the privacy scrubber**: input capped at 5,000 chars and `scrub` stays correct on dense input. → Task 5 test `handles dense 5000-char input`.
5. **Narrow phones (360 px) and no WebGL**: no horizontal scroll; 3D shapes fail quietly to nothing. → Task 2 Step 5 (WebGL try/catch) + Task 6 Step 3.

---

### Task 1: Tile transition, specialty data, switcher, shell and the new `/about` page

**Files:**
- Create: `components/ui/tile-transition.tsx`
- Create: `components/specialties/data.ts`
- Create: `components/specialties/ui.tsx`
- Create: `components/specialties/SpecialtySwitcher.tsx`
- Create: `components/specialties/SpecialtyShell.tsx`
- Create: `components/specialties/web/WebDevSpecialty.tsx`, `agentic/AgenticSpecialty.tsx`, `apps/AppDevSpecialty.tsx`, `custom/CustomSoftwareSpecialty.tsx` (placeholders: shell with a "Demo coming in Task N" preview box)
- Rewrite: `app/about/page.tsx`
- Modify: `package.json` (add `"test": "node --test tests/*.test.mjs"`)
- Test: `tests/data.test.mjs`

**Interfaces:**
- Produces:
  - `TileTransition` (default + named), `TileTransitionHandle = { run(swap: () => void | Promise<void>, options?: { x?: number; y?: number; label?: string }): Promise<void> }`; props `{ ref?, tiles?: number = 12, color?: string = "#111", duration?: number = 520, labelMs?: number = 900, className?: string }`.
  - `data.ts`: `type SpecialtyId = "web" | "agentic" | "apps" | "custom"`; `type Specialty = { id: SpecialtyId; name: string; short: string; sentence: string; cta: string }`; `SPECIALTIES: readonly Specialty[]`; `parseSpecialtyParam(p: string | null): number`; `nextIndex(i: number): number`.
  - `ui.tsx`: `ChoiceGroup<T extends string>({ label, options: readonly { value: T; label: string; swatch?: string }[], value: T, onChange(v: T) })` (single-select, `<fieldset>`+`<legend>`, buttons with `aria-pressed`); `ToggleGroup<T extends string>({ label, options, values: readonly T[], onToggle(v: T) })` (multi-select, same look); `TextField({ label, value, onChange(v: string), maxLength, placeholder? })`.
  - `SpecialtyShell({ specialty: Specialty; controls: ReactNode; preview: ReactNode; below?: ReactNode; onNext(e: React.MouseEvent<HTMLElement>): void })` — renders `<h1 tabIndex={-1} data-specialty-title={specialty.id}>`.
  - `SpecialtySwitcher({ active: number; onGo(i: number, e: React.MouseEvent<HTMLElement>): void })`.
  - Every specialty component: `default function XSpecialty({ onNext }: { onNext(e: React.MouseEvent<HTMLElement>): void })`.

- [ ] **Step 1: Write the failing test** — `tests/data.test.mjs`

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { SPECIALTIES, parseSpecialtyParam, nextIndex } from "../components/specialties/data.ts";

test("four specialties in the owner's order", () => {
  assert.deepEqual(SPECIALTIES.map((s) => s.name),
    ["Web development", "Agentic workflows", "Application development", "Custom software"]);
  assert.deepEqual(SPECIALTIES.map((s) => s.short), ["Web", "Agents", "Apps", "Custom"]);
});
test("parseSpecialtyParam maps 1..4 to 0..3, anything else to 0", () => {
  assert.equal(parseSpecialtyParam("1"), 0);
  assert.equal(parseSpecialtyParam("4"), 3);
  for (const bad of [null, "", "0", "5", "-1", "2.5", "abc", " 2"]) assert.equal(parseSpecialtyParam(bad), 0, String(bad));
});
test("nextIndex wraps", () => {
  assert.equal(nextIndex(0), 1);
  assert.equal(nextIndex(3), 0);
});
```

- [ ] **Step 2: Add the `test` script, run `npm test`** — Expected: FAIL, cannot find module `data.ts`.

- [ ] **Step 3: Implement `components/specialties/data.ts`** with this exact copy:

| id | name | short | sentence | cta |
|---|---|---|---|---|
| web | Web development | Web | Sites that load fast and feel alive. Build a tiny one below and every choice updates live. | Start a web project |
| agentic | Agentic workflows | Agents | AI agents that answer phones, book jobs and handle the busywork. Set one up for a business and listen to a test call. | Plan an agent with us |
| apps | Application development | Apps | Phone apps for iPhone and Android. Pick a business, then tap through the app we'd ship. | Start an app |
| custom | Custom software | Custom | Scripts, privacy tools, bots: whatever the job needs. These ones run right here in your browser. | Describe your tool |

`parseSpecialtyParam` accepts only the exact strings `"1"`–`"4"`.

- [ ] **Step 4: Run `npm test`** — Expected: 3 passing.

- [ ] **Step 5: Create `components/ui/tile-transition.tsx`** from the owner's pasted component, with these changes only: fix the `\!` escapes to `!`; add `labelMs` prop used as the label animation duration; render the overlay through `createPortal(…, document.body)` gated by an `isClient` value from `useSyncExternalStore(() => () => {}, () => true, () => false)`; overlay class `z-[90]` instead of `z-[100]`; label class `font-light` instead of `font-semibold`; add the lint-suppression comment on the resize `fit()` call in the effect.

- [ ] **Step 6: Build the shell, switcher, ui controls, four placeholder specialties and rewrite `app/about/page.tsx`**
  - Switcher: `nav aria-label="Specialties"`, fixed `top-20` centred, `z-40`, pill `bg-ink-elev/90 backdrop-blur border border-line`; buttons show `short` below `md`, `name` at `md`+; active button `bg-ember text-black`, `aria-current="page"`; min height 44px.
  - Shell layout: `max-w-7xl mx-auto px-6 sm:px-10 pt-40 pb-20`; grid `lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] gap-x-12 gap-y-8`; DOM order header → preview (`lg:col-start-2 lg:row-start-1 lg:row-span-2`) → controls (`lg:col-start-1 lg:row-start-2`); optional `below` after `mt-24 border-t border-line pt-14`; footer row with CTA `Link href="/contact"` (pill, `border-white/20 hover:border-ember hover:text-ember`) and a "Next: {name}" button calling `onNext`.
  - Page: `useState(() => parseSpecialtyParam(searchParams.get("p")))`; `loaders` array of the four `() => import(…)` functions with `React.lazy` wrappers inside one `<Suspense fallback={<div className="min-h-dvh" />}>`; preload all four in `requestIdleCallback` (fallback `setTimeout 1500`) after mount.
  - `go(i, origin?)`: ignore if `i === at`; `tiles.current?.run(swap, { x, y, label: SPECIALTIES[i].name })` where `swap` = `await loaders[i]()` → `flushSync(() => setAt(i))` → `window.scrollTo({ top: 0 })` → `history.pushState(null, "", "?p=" + (i + 1))` → wait (rAF poll, max 1500 ms) for `[data-specialty-title="<id>"]` → `.focus({ preventScroll: true })`. After `run` resolves, re-read `location.search`; if it names a different specialty than shown, call `go` again from centre.
  - Back/forward + Navbar "Specialties" link: effect on `searchParams` — if `parseSpecialtyParam(p)` differs from the shown index, `go(want)` from screen centre.
  - Mount `<TileTransition ref={tiles} tiles={12} duration={420} labelMs={700} color="#ff6b1a" className="[--label:#000]" />`, then `<TechStack showHeader={false} compact />`, then `<Footer mobileSlim />`. Keep the `Suspense` wrapper around the inner component (uses `useSearchParams`).

- [ ] **Step 7: Verify in the browser** (`npm run dev`, `/about`): switcher shows 4 items; clicking one plays the ember wave from the click point with the black name label, swaps under cover, lands at top with the `<h1>` focused; URL becomes `?p=N`; browser Back replays the wave to the previous specialty; double-clicking another item mid-wave ends with the page matching the URL; `/about?p=3` opens on Application development; with reduced motion emulated the swap is instant.

- [ ] **Step 8: Run `npx tsc --noEmit && npx eslint app components && npm test`** — Expected: all clean.

---

### Task 2: Web development — "Build a mini site"

**Files:**
- Create: `components/specialties/web/site.ts`, `SitePreview.tsx`, `ThreeObject.tsx`, `addons.ts`
- Modify: `components/specialties/web/WebDevSpecialty.tsx` (replace placeholder)
- Delete: `components/WebDevPractice.tsx`, `components/UiUxPracticeScene.tsx`
- Test: `tests/site.test.mjs`

**Interfaces:**
- Consumes: `SpecialtyShell`, `ChoiceGroup`, `TextField`, `SPECIALTIES[0]`; `PyramidAnimation` (`components/PyramidAnimation.tsx`, props `{ wireframe?, color?, speed?, axis?, edges?, className? }`).
- Produces (`site.ts`): `type PaletteId = "night" | "paper" | "ocean" | "forest"`; `PALETTES: Record<PaletteId, { label: string; bg: string; ink: string; muted: string; accent: string }>`; `type EffectId = "rise" | "type" | "blur" | "split"`; `EFFECTS: readonly { value: EffectId; label: string }[]`; `type ShapeId = "none" | "orb" | "knot" | "pyramid"`; `SHAPES: readonly { value: ShapeId; label: string }[]`; `domainFromName(name: string): string`.

- [ ] **Step 1: Write the failing test** — `tests/site.test.mjs`

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { domainFromName, PALETTES, EFFECTS, SHAPES } from "../components/specialties/web/site.ts";

test("domainFromName slugs names", () => {
  assert.equal(domainFromName("Juniper Coffee"), "juniper-coffee.com");
  assert.equal(domainFromName("  Café  Olé!! "), "cafe-ole.com");
  assert.equal(domainFromName("Tom's Bikes & Co."), "toms-bikes-co.com");
});
test("domainFromName falls back when nothing usable", () => {
  for (const s of ["", "   ", "%%%", "🍕🍕"]) assert.equal(domainFromName(s), "your-business.com");
});
test("domainFromName caps the slug at 30 chars with no trailing dash", () => {
  const d = domainFromName("The Very Long Name Of A Neighbourhood Bakery");
  const slug = d.replace(/\.com$/, "");
  assert.ok(slug.length <= 30);
  assert.ok(!slug.endsWith("-"));
});
test("option lists", () => {
  assert.deepEqual(Object.keys(PALETTES), ["night", "paper", "ocean", "forest"]);
  assert.deepEqual(EFFECTS.map((e) => e.label), ["Rise", "Type", "Blur", "Split"]);
  assert.deepEqual(SHAPES.map((s) => s.label), ["None", "Orb", "Knot", "Pyramid"]);
});
```

- [ ] **Step 2: Run `npm test`** — Expected: FAIL, module not found.

- [ ] **Step 3: Implement `site.ts`.** Apostrophes are dropped (not turned into dashes); diacritics stripped via `normalize("NFKD")`. Palettes: night `{bg:"#000000",ink:"#ffffff",muted:"rgba(255,255,255,.6)",accent:"#ff6b1a"}`, paper `{bg:"#f3efe6",ink:"#1c1a17",muted:"#5d574d",accent:"#c2410c"}`, ocean `{bg:"#0a1f33",ink:"#e8f4ff",muted:"#8fb3d1",accent:"#38bdf8"}`, forest `{bg:"#0f2a1d",ink:"#effbe9",muted:"#9cc3a8",accent:"#a3e635"}`.

- [ ] **Step 4: Run `npm test`** — Expected: PASS.

- [ ] **Step 5: `ThreeObject.tsx`** — `default function ThreeObject({ shape, accent }: { shape: "orb" | "knot"; accent: string })`. `import("three")` inside the effect; transparent renderer, `setPixelRatio(Math.min(devicePixelRatio, 1.5))`; orb = `IcosahedronGeometry(1, 5)` + `MeshPhysicalMaterial` (metalness .3, roughness .25, clearcoat 1); knot = `TorusKnotGeometry(0.75, 0.26, 180, 24)` + `MeshStandardMaterial`; an accent-coloured point light + soft ambient; auto-rotate, pointer-drag adds rotation; `ResizeObserver` for size; `IntersectionObserver` pauses the rAF loop off-screen; reduced motion renders one frame; wrap renderer creation in try/catch and render nothing on failure; dispose geometry/material/renderer on unmount. Accent changes update material/light colour without rebuilding the scene.

- [ ] **Step 6: `SitePreview.tsx`** — `default function SitePreview({ name, tagline, palette, effect, shape, device, replayKey }: { name: string; tagline: string; palette: PaletteId; effect: EffectId; shape: ShapeId; device: "desktop" | "phone"; replayKey: number })`. Browser frame (three dots + address bar showing `domainFromName(name)`), tiny nav (name + 3 dummy links hidden on phone width), headline = name (fallback "Your business"), tagline, CTA button "Order ahead" in accent, 3D object beside headline (stacked under it on phone width). Entrance animations are keyed by `` `${effect}-${replayKey}` `` only (typing in the name must not replay): Rise = staggered `y 24→0` + fade; Type = headline characters revealed one by one (stagger 0.045s, opacity step); Blur = `filter blur(12px)→0` + `scale 1.04→1`; Split = characters from random `y ±40px`, `rotate ±20°`. Device toggle animates the frame's `max-width` between 100% and 390px.

- [ ] **Step 7: `addons.ts` + `WebDevSpecialty.tsx`** — move `ADDONS` (with its `Addon` type and icons) verbatim from `components/UiUxPracticeScene.tsx` into `addons.ts`. Controls: Name (`maxLength 24`, default "Juniper Coffee"), Tagline (`maxLength 60`, default "Small-batch coffee, roasted every morning."), Look, Motion, 3D object (default "orb"), plus Desktop/Phone and a Replay button under the preview. `below`: heading "Already have a site?" with one sentence ("Upgrades for sites already live, no rebuild needed."), add-ons as rows (icon, name, tagline, price + period, right-aligned), then the bundle note copy from the old screen ("Pair 3, save 20%. Add any three of the above to a project and the bundle discount lands automatically. Ask about quarterly retainers for ongoing teams."). Then delete `components/WebDevPractice.tsx` and `components/UiUxPracticeScene.tsx`.

- [ ] **Step 8: Verify in browser** at 1440 px and 390 px: every control changes the preview at once; Replay replays; typing a 24-char name or an emoji-only name keeps the layout intact and the address bar shows the fallback domain; Orb/Knot drag-rotate; Pyramid shows the ASCII pyramid; switching away from Web development leaves no running rAF (Performance panel idle).

- [ ] **Step 9: Run `npx tsc --noEmit && npx eslint app components && npm test`** — Expected: clean.

---

### Task 3: Agentic workflows — "Build a voice agent"

**Files:**
- Create: `components/specialties/agentic/script.ts`, `CallPanel.tsx`, `agents.ts`
- Modify: `components/specialties/agentic/AgenticSpecialty.tsx` (replace placeholder)
- Delete: `components/SoftwareEngineeringPractice.tsx`
- Test: `tests/script.test.mjs`

**Interfaces:**
- Consumes: `SpecialtyShell`, `ChoiceGroup`, `ToggleGroup`, `TextField`, `SPECIALTIES[1]`.
- Produces (`script.ts`): `type BusinessId = "dental" | "restaurant" | "auto" | "salon"`; `type JobId = "book" | "answer" | "message" | "text"`; `type VoiceId = "warm" | "clear" | "upbeat"`; `BUSINESSES: Record<BusinessId, Business>`; `jobLabel(job: JobId, business: BusinessId): string`; `VOICES: Record<VoiceId, { label: string; rate: number; pitch: number }>`; `type CallLine = { who: "caller" | "agent"; text: string; action?: string }`; `buildCallScript(business: BusinessId, jobs: readonly JobId[], agentName: string): { lines: CallLine[]; summary: { bookings: number; messages: number; texts: number } }`.

- [ ] **Step 1: Write the failing test** — `tests/script.test.mjs`

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { buildCallScript, BUSINESSES, jobLabel, VOICES } from "../components/specialties/agentic/script.ts";

const ALL = ["book", "answer", "message", "text"];
const actions = (s) => s.lines.filter((l) => l.action).map((l) => l.action);

test("greeting uses business place and agent name", () => {
  const s = buildCallScript("dental", ALL, "Nova");
  assert.equal(s.lines[0].who, "agent");
  assert.match(s.lines[0].text, new RegExp(`${BUSINESSES.dental.place}.*Nova`));
});
test("empty or blank agent name falls back to Ava", () => {
  assert.match(buildCallScript("salon", ALL, "   ").lines[0].text, /Ava/);
});
test("booking + texting on: one booking, one text, booking action names the slot", () => {
  const s = buildCallScript("auto", ALL, "Ava");
  assert.deepEqual(s.summary, { bookings: 1, messages: 0, texts: 1 });
  assert.ok(actions(s).includes(`Booked ${BUSINESSES.auto.slot}`));
  assert.ok(actions(s).includes("Texted confirmation"));
});
test("booking off, messages on: takes a message, never books", () => {
  const s = buildCallScript("dental", ["answer", "message"], "Ava");
  assert.deepEqual(s.summary, { bookings: 0, messages: 1, texts: 0 });
  assert.ok(!actions(s).some((a) => a.startsWith("Booked")));
});
test("answer off: no question-and-answer exchange", () => {
  const s = buildCallScript("restaurant", ["book"], "Ava");
  assert.ok(!s.lines.some((l) => l.text === BUSINESSES.restaurant.question));
});
test("no jobs: still a valid greeting and goodbye, zero summary", () => {
  const s = buildCallScript("salon", [], "Ava");
  assert.ok(s.lines.length >= 2);
  assert.equal(s.lines.at(-1).who, "agent");
  assert.deepEqual(s.summary, { bookings: 0, messages: 0, texts: 0 });
});
test("restaurant books reservations, others appointments", () => {
  assert.equal(jobLabel("book", "restaurant"), "Take reservations");
  assert.equal(jobLabel("book", "dental"), "Book appointments");
});
test("voices", () => assert.deepEqual(Object.keys(VOICES), ["warm", "clear", "upbeat"]));
```

- [ ] **Step 2: Run `npm test`** — Expected: FAIL, module not found.

- [ ] **Step 3: Implement `script.ts`.** `Business = { label; place; request; question; answer; answerAction; slot; bookingWord }`. Values: dental `{label:"Dental clinic", place:"Bright Smile Dental", request:"Hi, I chipped a tooth. Can I get in this week?", question:"Do you take Delta Dental?", answer:"We do. You'd just pay your usual copay.", answerAction:"Checked insurance list", slot:"Thu 3:00 PM", bookingWord:"appointment"}`; restaurant `{label:"Restaurant", place:"Olive & Ember", request:"Hi, can I get a table for four on Friday?", question:"Do you have vegan options?", answer:"Yes, about a third of the menu, marked with a leaf.", answerAction:"Checked the menu", slot:"Fri 7:30 PM", bookingWord:"reservation"}`; auto `{label:"Auto shop", place:"Ridgeway Auto", request:"My brakes are squeaking. Can someone take a look?", question:"How long does a brake check take?", answer:"About forty minutes, and it's free with any repair.", answerAction:"Looked up service times", slot:"Tue 9:00 AM", bookingWord:"drop-off"}`; salon `{label:"Hair salon", place:"Studio Nine", request:"Hi, I'd like a cut and colour next week.", question:"How much is a cut and colour?", answer:"It starts at 120 dollars, depending on length.", answerAction:"Checked the price list", slot:"Wed 11:00 AM", bookingWord:"appointment"}`. Line order: greeting → caller request → (answer on: caller question, agent answer + answerAction) → (book on: agent offers `slot` with action "Checked open times", caller accepts, agent confirms with action `Booked ${slot}` [+ text on: "I've texted you a confirmation." action "Texted confirmation"]) or (book off + message on: agent takes a message, action "Left message for staff") or (book off + message off: agent points to online booking [+ text on: texts the link, action "Texted booking link"]) → caller thanks → agent goodbye. Voices: warm `{rate:.95,pitch:.9}`, clear `{rate:1,pitch:1}`, upbeat `{rate:1.08,pitch:1.15}`.

- [ ] **Step 4: Run `npm test`** — Expected: PASS.

- [ ] **Step 5: `CallPanel.tsx`** — `default function CallPanel({ script, agentName, voice, sound, running, onEnd }: { script: ReturnType<typeof buildCallScript>; agentName: string; voice: VoiceId; sound: boolean; running: boolean; onEnd(): void })`. While `running`: plays lines one at a time; each line's dwell = `max(900, 45 ms × chars)`, or, when `sound`, until `SpeechSynthesisUtterance.onend` (with the same dwell as a timeout fallback); caller lines use pitch 0.8. Shows call timer (mm:ss), agent name, 24-bar waveform animating only while a line is "spoken" (ember for agent, white/60 for caller), transcript bubbles (caller left, agent right, `aria-live="polite"`), and an action log rail. At the end shows a summary: "Handled in m:ss · N booking(s) · no staff time" built from `summary`. Uses a run-token ref so any change of props or unmount cancels timers and calls `speechSynthesis.cancel()`. Idle state: "Press Start test call to hear {agentName} pick up."

- [ ] **Step 6: `agents.ts` + `AgenticSpecialty.tsx`** — move `Agent`, `AgentCategory`, `AGENT_CATEGORIES` verbatim from `components/SoftwareEngineeringPractice.tsx`. Controls: Business (default dental), Agent name (`maxLength 16`, default "Ava"), Voice (default warm), Jobs (`ToggleGroup`, default all four; the last checked one cannot be unchecked), Sound toggle (default off; hidden if `!("speechSynthesis" in window)`), primary button "Start test call" / "End call". Changing any control while running ends the call. `below`: heading "More agents we build", categories as labelled groups of rows (name, description, tags as small text). Then delete `components/SoftwareEngineeringPractice.tsx`.

- [ ] **Step 7: Verify in browser:** each business produces its own call; unchecking Book appointments changes the call to a message; Sound on speaks lines; switching to another specialty mid-call or toggling Sound off mid-line stops speech immediately; a blank agent name shows "Ava".

- [ ] **Step 8: Run `npx tsc --noEmit && npx eslint app components && npm test`** — Expected: clean.

---

### Task 4: Application development — "Tap through an app"

**Files:**
- Create: `components/specialties/apps/app-data.ts`, `PhoneApp.tsx`
- Modify: `components/specialties/apps/AppDevSpecialty.tsx` (replace placeholder)
- Test: `tests/app-data.test.mjs`

**Interfaces:**
- Consumes: `SpecialtyShell`, `ChoiceGroup`, `TextField`, `SPECIALTIES[2]`.
- Produces (`app-data.ts`): `type AppBusinessId = "bakery" | "gym" | "groomer"`; `type AppItem = { id: string; name: string; detail: string; priceCents: number }`; `APP_BUSINESSES: Record<AppBusinessId, AppBusiness>` where `AppBusiness = { label; defaultName; greeting; listTab; cartTab; addLabel; confirmLabel; doneTitle; notification; maxPerItem: number; items: AppItem[] }`; `type AppTab = "home" | "list" | "cart" | "done"`; `type AppState = { tab: AppTab; cart: Record<string, number> }`; `INITIAL_APP_STATE: AppState`; `type AppAction = { type: "go"; tab: AppTab } | { type: "add"; id: string; max: number } | { type: "remove"; id: string } | { type: "confirm" } | { type: "reset" }`; `appReducer(s: AppState, a: AppAction): AppState`; `cartCount(cart): number`; `cartTotalCents(cart, items: readonly AppItem[]): number`; `formatPrice(cents: number): string`.

- [ ] **Step 1: Write the failing test** — `tests/app-data.test.mjs`

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { appReducer, INITIAL_APP_STATE as S0, cartCount, cartTotalCents, formatPrice, APP_BUSINESSES } from "../components/specialties/apps/app-data.ts";

const add = (s, id, max) => appReducer(s, { type: "add", id, max });

test("add respects max per item", () => {
  assert.equal(add(add(S0, "a", 9), "a", 9).cart.a, 2);
  assert.equal(add(add(S0, "a", 1), "a", 1).cart.a, 1);
});
test("remove decrements and deletes at zero", () => {
  const s = appReducer(add(S0, "a", 9), { type: "remove", id: "a" });
  assert.deepEqual(s.cart, {});
});
test("confirm with empty cart does nothing", () => {
  assert.deepEqual(appReducer(S0, { type: "confirm" }), S0);
});
test("confirm moves to done and clears cart", () => {
  const s = appReducer(add(S0, "a", 9), { type: "confirm" });
  assert.equal(s.tab, "done");
  assert.deepEqual(s.cart, {});
});
test("reset returns the initial state", () => {
  assert.deepEqual(appReducer({ tab: "cart", cart: { a: 2 } }, { type: "reset" }), S0);
});
test("count, total and price format", () => {
  const items = [{ id: "a", name: "", detail: "", priceCents: 350 }, { id: "b", name: "", detail: "", priceCents: 1200 }];
  assert.equal(cartCount({ a: 2, b: 1 }), 3);
  assert.equal(cartTotalCents({ a: 2, b: 1 }, items), 1900);
  assert.equal(formatPrice(1900), "$19.00");
});
test("bookings allow one of each, bakery allows several", () => {
  assert.equal(APP_BUSINESSES.gym.maxPerItem, 1);
  assert.equal(APP_BUSINESSES.groomer.maxPerItem, 1);
  assert.ok(APP_BUSINESSES.bakery.maxPerItem > 1);
});
```

- [ ] **Step 2: Run `npm test`** — Expected: FAIL, module not found.

- [ ] **Step 3: Implement `app-data.ts`.** `INITIAL_APP_STATE = { tab: "home", cart: {} }`. Businesses (4 items each, builder picks item names/prices): bakery `{label:"Bakery", defaultName:"Crumb", listTab:"Menu", cartTab:"Bag", addLabel:"Add", confirmLabel:"Place order", doneTitle:"Order placed", notification:"Your order is ready for pickup at 8:15.", maxPerItem:9}`; gym `{label:"Gym", defaultName:"Lift", listTab:"Classes", cartTab:"Booked", addLabel:"Book", confirmLabel:"Confirm classes", doneTitle:"You're booked", notification:"Spin class starts in 1 hour. See you there.", maxPerItem:1}`; groomer `{label:"Pet groomer", defaultName:"Fluff", listTab:"Services", cartTab:"Visit", addLabel:"Add", confirmLabel:"Book visit", doneTitle:"Visit booked", notification:"Biscuit's groom is confirmed for Sat 10:00 AM.", maxPerItem:1}`.

- [ ] **Step 4: Run `npm test`** — Expected: PASS.

- [ ] **Step 5: `PhoneApp.tsx` + `AppDevSpecialty.tsx`** — `default function PhoneApp({ business, appName, accent, dark }: { business: AppBusinessId; appName: string; accent: string; dark: boolean })`, remounted via `key={business}`. CSS handset ~300×620 (scales down to fit width), status bar, app header with `appName` (fallback = `defaultName`), screens slide horizontally on tab change, bottom tab bar Home / `listTab` / `cartTab` with a count badge, list rows with `addLabel` button (shows "Added"/"Booked" when at max), cart with qty, total (bakery) and `confirmLabel`; `done` screen with an animated check, `doneTitle`, and "Start over"; 1.2 s after `done`, a push-notification banner slides down from the top of the screen with `notification` and auto-hides after 4 s. Specialty controls: Business (default bakery), App name (`maxLength 14`), Accent (4 swatches: `#ff6b1a`, `#38bdf8`, `#a3e635`, `#f472b6`), Light/Dark (`ChoiceGroup`). `below`: heading "What ships with your app" and four rows: "iPhone and Android from one build", "Sign-in and payments", "Push notifications", "A dashboard for you to manage orders and bookings".

- [ ] **Step 6: Verify in browser:** add/remove updates the badge and total; gym won't book the same class twice; confirm → check → notification; Start over resets; switching business resets the app; a 14-char app name fits the header; the handset fits at 360 px.

- [ ] **Step 7: Run `npx tsc --noEmit && npx eslint app components && npm test`** — Expected: clean.

---

### Task 5: Custom software — "Try a real tool"

**Files:**
- Create: `components/specialties/custom/scrub.ts`, `PrivacyScrubber.tsx`, `AutomationGraph.tsx`, `ScraperScript.tsx`
- Modify: `components/specialties/custom/CustomSoftwareSpecialty.tsx` (replace placeholder)
- Delete: `components/PersonalToolsPractice.tsx`
- Test: `tests/scrub.test.mjs`

**Interfaces:**
- Consumes: `SpecialtyShell`, `ToggleGroup`, `SPECIALTIES[3]`; `EditTool` from `components/EditTool.tsx` (props used today: `state`, `variant="write"`, `filePath`, `newContent`).
- Produces (`scrub.ts`): `type ScrubKind = "email" | "phone" | "card" | "address"`; `SCRUB_KINDS: readonly { value: ScrubKind; label: string }[]` (labels "Emails", "Phone numbers", "Card numbers", "Addresses"); `type Segment = { text: string; kind?: ScrubKind }`; `scrub(text: string, kinds: readonly ScrubKind[]): { segments: Segment[]; counts: Record<ScrubKind, number>; cleaned: string }`; `SAMPLE_TEXT: string`.

- [ ] **Step 1: Write the failing test** — `tests/scrub.test.mjs`

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { scrub, SAMPLE_TEXT } from "../components/specialties/custom/scrub.ts";

const ALL = ["email", "phone", "card", "address"];
const joined = (r) => r.segments.map((s) => s.text).join("");

test("email", () => {
  const r = scrub("Mail jane.doe@example.com now", ALL);
  assert.equal(r.counts.email, 1);
  assert.equal(r.cleaned, "Mail [email hidden] now");
});
test("phone formats", () => {
  for (const p of ["(703) 555-0142", "703-555-0142", "+1 703 555 0142", "703.555.0142"])
    assert.equal(scrub(`call ${p} today`, ALL).counts.phone, 1, p);
});
test("Luhn-valid card counts as card, not phone", () => {
  const r = scrub("card 4111 1111 1111 1111 ok", ALL);
  assert.equal(r.counts.card, 1);
  assert.equal(r.counts.phone, 0);
});
test("Luhn-invalid 16 digits is not a card", () => {
  assert.equal(scrub("ref 1234 5678 9012 3456", ALL).counts.card, 0);
});
test("street address", () => {
  assert.equal(scrub("Ship to 1420 Maple Grove Ave, Leesburg", ALL).counts.address, 1);
});
test("only enabled kinds are hidden", () => {
  const r = scrub("a@b.co or 703-555-0142", ["email"]);
  assert.equal(r.counts.phone, 0);
  assert.match(r.cleaned, /703-555-0142/);
});
test("segments always rebuild the original text", () => {
  for (const t of [SAMPLE_TEXT, "", "no secrets here"]) assert.equal(joined(scrub(t, ALL)), t);
});
test("empty text", () => {
  const r = scrub("", ALL);
  assert.equal(r.cleaned, "");
  assert.deepEqual(r.counts, { email: 0, phone: 0, card: 0, address: 0 });
});
test("sample text hides something of every kind", () => {
  const { counts } = scrub(SAMPLE_TEXT, ALL);
  for (const k of ALL) assert.ok(counts[k] >= 1, k);
});
test("handles dense 5000-char input", () => {
  const t = "x@y.io ".repeat(800).slice(0, 5000);
  const r = scrub(t, ALL);
  assert.equal(r.counts.email, Math.floor(5000 / 7));
  assert.equal(joined(r), t);
});
```

- [ ] **Step 2: Run `npm test`** — Expected: FAIL, module not found.

- [ ] **Step 3: Implement `scrub.ts`.** Collect matches per enabled kind in priority order email → card → phone → address, dropping any match that overlaps an already-accepted range; sort by start; build segments; `cleaned` replaces each hidden segment with `[<kind> hidden]` (`[email hidden]`, `[phone hidden]`, `[card hidden]`, `[address hidden]`). Card = 13–19 digits with optional single spaces/dashes between digits that pass a Luhn check. Phone = optional `+1`, then 3-3-4 digits with optional `()`, space, dot or dash separators, word-bounded. Address = 1–5 digits, 1–3 capitalised words, then a street suffix (Street, St, Avenue, Ave, Road, Rd, Boulevard, Blvd, Lane, Drive, Dr, Court, Ct, Way, Place, Pl) with optional trailing dot. `SAMPLE_TEXT` = a short customer email from "Dana Whitfield" containing one email, one phone, one Luhn-valid test card (`4242 4242 4242 4242`) and one street address.

- [ ] **Step 4: Run `npm test`** — Expected: PASS.

- [ ] **Step 5: Move the old tools.** `AutomationGraph.tsx`: move `NodeKind`, `ToolNode`, `Connection`, `GraphPreset`, `NODE_W`, `NODE_H`, `KIND_STYLE`, `SOCIAL_PRESET`, `ConnectionPath`, `GraphCanvas` and the panel around `<GraphCanvas preset={preset} />` (header, "Drag to rearrange", footer status) verbatim from `components/PersonalToolsPractice.tsx`; export `default function AutomationGraph()`. `ScraperScript.tsx`: move `SCRAPER_CODE`, the typewriter state/effect (600 ms delay, 18 ms/char) and the `<EditTool … />` usage plus its explanatory paragraph; export `default function ScraperScript()`; the typewriter starts when the tab is first shown (component mounts on tab open).

- [ ] **Step 6: `PrivacyScrubber.tsx` + `CustomSoftwareSpecialty.tsx`.** Scrubber: editable `<textarea>` (`text-base`, `maxLength 5000`, prefilled `SAMPLE_TEXT`), `ToggleGroup` of `SCRUB_KINDS` (all on), output pane rendering segments with hidden ones as ember-tinted blocks reading e.g. "email hidden", a count line ("Hid 1 email, 1 phone number, 1 card number, 1 address" — singular/plural correct, "Nothing to hide yet" when zero), "Copy cleaned text" (clipboard; label flips to "Copied" for 1.5 s), and the note "Runs in your browser. Nothing is sent anywhere." Specialty: the preview is an app window with tabs (`role="tablist"`, `aria-selected`): "Privacy scrubber" (default), "Scripts" (`ScraperScript`), "Automations" (`AutomationGraph`). The left column holds a short line per tab describing what it does (no extra controls). `below`: heading "Other things we've built" and a wrapped list: Ad blockers, Discord bots, Invoice generators, Price trackers, File renamers, Social media cleanup, Form fillers. Then delete `components/PersonalToolsPractice.tsx`.

- [ ] **Step 7: Verify in browser:** editing the sample re-cleans live; toggles un-hide kinds; copy works; Scripts tab types the scraper; Automations nodes drag; pasting a 5,000-char block stays responsive.

- [ ] **Step 8: Run `npx tsc --noEmit && npx eslint app components && npm test`** — Expected: clean.

---

### Task 6: Whole-page verification and notes

**Files:**
- Modify: memory note `project_specialties_redesign.md` (outside repo) and `docs/superpowers/specs/…` only if behaviour changed during build.

- [ ] **Step 1: `npm run build`** — Expected: build succeeds; `/about` listed.
- [ ] **Step 2: `git status`** — Expected: only files named in Tasks 1–5 changed/added/deleted beyond what was already dirty; no imports of the four deleted files remain (`grep -r "WebDevPractice\|SoftwareEngineeringPractice\|UiUxPracticeScene\|PersonalToolsPractice" app components` → no output).
- [ ] **Step 3: Browser pass at 1440 px, 768 px and 360 px:** every demo usable, no horizontal scroll, switcher fits with short labels, keyboard Tab reaches every control with a visible focus ring, reduced-motion emulation gives instant swaps and static 3D, console has no errors or CSP violations.
- [ ] **Step 4: Report to the owner** in plain words with screenshots of each specialty; update memory.
