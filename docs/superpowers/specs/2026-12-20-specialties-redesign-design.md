# Specialties page redesign — design

Date: 2026-12-20 · Route: `/about` (nav label "Specialties") · Branch at time of writing: `refresh/brand-and-iphone`

## 1. Intent

The owner wants the Specialties page to *show* what LN Technologies can build instead of describing it in four boxes. Each specialty becomes its own full page with a hands-on demo a visitor can play with, and moving between specialties plays a tile-wave transition. Success: a visitor spends time poking at a demo, understands what each specialty means for their business, and clicks through to Contact.

## 2. Decided by the owner

- Replace the 2×2 grid of practice cards. No grid, no "boxes".
- Four specialties, in this order: **Web development, Agentic workflows, Application development, Custom software.** (Replaces Web dev / Software engineering / UI/UX / Personal tools.)
- Tile-like transition between specialty pages, using the pasted `TileTransition` component.
- Each page has an interactive visual:
  - Web development: visitor makes a small custom website with effects, transitions, 3D elements.
  - Agentic workflows: e.g. create an AI voice agent for a business.
  - Custom software: "literally anything" — customer scripts, privacy tools, any specific software.
  - Application development: no example given; owner did not object to the proposed tap-through phone app.
- Theme, fonts and colours stay consistent with the current site.
- **Approach A for old content: reuse the good parts** (see §6).

## 3. Goals / non-goals / anti-goals

**Goals**
- Four distinct, genuinely interactive demos. Every control changes something visible immediately.
- Tile wave on every specialty switch, starting from where the visitor clicked.
- Works on phones (≥ 360 px wide) and with keyboard; respects reduced motion.
- Each page ends in a clear path to `/contact`.

**Non-goals**
- No real backend for any demo (no real phone calls, no saved sites, no real app builds).
- No new routes per specialty, no per-specialty SEO metadata.
- No changes to other pages, the Navbar, Footer or global page transition.

**Anti-goals (failure even if it "works")**
- Demos that are fake-looking static images or that need explanation to use.
- A transition so long that switching specialties feels sluggish.
- Introducing a new font, a new accent colour family, or a generic SaaS card grid.
- Heavy 3D/JS loaded for a visitor who never opens that specialty.

## 4. Constraints found in the project

- Next.js 16.2.6, React 19.2, Tailwind v4 (`@theme` in `app/globals.css`), TypeScript, framer-motion 12, three 0.184, lucide-react 1.16. Not a shadcn project, but `lib/utils.ts` has `cn` and `@/` alias exists; there is no `components/ui/` folder yet — create it for the pasted component (shadcn convention).
- CSP in `next.config.ts`: `font-src 'self' data:` blocks Google Fonts → **do not** load the demo's Inter Tight; use Geist (already the site font). `img-src` allows Unsplash.
- `Permissions-Policy: microphone=()` → the voice agent demo cannot use the mic; it is a simulated call. Browser speech output (`speechSynthesis`) is allowed.
- Page content sits inside `<div class="relative z-10">` in `app/layout.tsx` (its own stacking context) and the Navbar is `fixed z-50` outside it → the tile overlay must be **portalled to `document.body`** to cover the Navbar.
- `body.grain::after` is a fixed z-100 noise overlay; tiles at z-[90] sit under it (grain over the tiles is fine).
- Conventions (memory): Navbar stays in layout; route transition stays opacity-only; heavy per-frame work uses rAF; honour `prefers-reduced-motion`; lint rule `react-hooks/set-state-in-effect`.
- The working tree has many uncommitted changes on this branch, including edits to the old practice components. Only touch files listed in §9.

## 5. Approaches considered

1. **One page, specialties swap in place (picked).** `/about` holds all four; the visible one is local state mirrored to `?p=1..4`. The tile wave covers the screen, the specialty swaps underneath, the wave clears. Fully under our control, so the swap always happens while the screen is covered; back/forward buttons still work via the URL.
2. **Four separate URLs** (`/about/web-development` …). Shareable per-specialty URLs, but the wave must be coordinated with Next's async navigation and the existing route fade, which risks a flash of the old/new page mid-wave.
3. **One long scrolling page** with all four stacked; the wave plays when jumping. Loses the "a page for each" feel the owner asked for, and loads all demos at once.

Owner handed the "how" to the builder; approach 1 chosen because it is the only one where the transition is guaranteed clean and the old `?p=` deep-link pattern keeps working.

## 6. Where old content goes (Approach A)

| Old screen (file) | What moves | New home |
|---|---|---|
| Web dev (`components/WebDevPractice.tsx`) | ASCII pyramid (`PyramidAnimation`, stays as-is) | A "3D object" option in the Web dev builder |
| UI/UX → actually the **Add-ons price list** (`components/UiUxPracticeScene.tsx`) | `ADDONS` list + bundle note | "Already have a site?" section at the bottom of Web development |
| Software engineering (`components/SoftwareEngineeringPractice.tsx`) | `AGENT_CATEGORIES` (Workflow / Customer support / DevOps) | "More agents we build" section on Agentic workflows |
| Personal tools (`components/PersonalToolsPractice.tsx`) | Draggable automation graph + scraper code typewriter (`EditTool`) | Two of the tool tabs on Custom software |

After moving, the four old files are deleted. `EditTool.tsx` and `PyramidAnimation.tsx` stay.

## 7. Visual system

**Colour** (all existing tokens — nothing new for the site chrome)
- `ink #000000` page · `ink-elev #131313` panels · `line rgba(255,255,255,.08)` hairlines
- `ember #ff6b1a` active states, tile wave · `ember-soft #ff8a3d` hover · `copy rgba(255,255,255,.65)` body text
- Demo *previews* (the mini website, the phone app) may use their own palettes — they represent a client's product, not LN's site.

**Type**: Geist only. Titles use existing `.page-title` (300 weight, tight tracking). Body uses `.page-copy`. Control labels in sentence case, small, white/50 — no all-caps eyebrow above every heading (one `.page-kicker` per page at most, if any). Tile label: Geist 300, black on ember.

**Layout concept — "workbench"**: on each page the demo *is* the hero. Title + one sentence + controls sit in a narrow left column; the live preview takes the wide right column. Each demo uses a different frame that matches its subject: browser window (web), phone call (agents), phone handset (apps), app window with tabs (custom).

```
desktop ≥1024
[navbar ......................................................]
              ( Web development | Agentic | Apps | Custom )   ← fixed switcher
 Web development                   ┌───────────────────────────────┐
 Sites that load fast and feel     │ ● ● ●   juniper-coffee.com     │
 alive. Build a tiny one —         │                                │
 every choice updates live.        │     LIVE PREVIEW               │
                                   │     (palette, motion, 3D)      │
 Name     [Juniper Coffee     ]    │                                │
 Look     ● ● ● ●                  └───────────────────────────────┘
 Motion   Rise  Type  Blur  Split        Desktop | Phone    Replay
 3D       None  Orb  Knot  Pyramid
 ───────────────────────────────────────────────────────────────────
 [secondary section: add-ons / more agents / ships-with list]
 [Start a web project]                       Next: Agentic workflows
 [Familiar-with marquee]  [Footer]

mobile
 switcher (short labels: Web · Agents · Apps · Custom)
 Title + sentence
 Preview (full width)
 Controls (stacked under the preview so changes are visible)
 secondary section · CTA · Next
```

Alignment: left-aligned text throughout; the preview stage is the only large visual.

**Principles**
1. The demo is the hero; no separate marketing banner above it.
2. Boldness is spent once: the ember tile wave with the big specialty name. Everything else is quiet — hairlines, `ink-elev` panels, ember only for the active choice.
3. Every control produces an instant, visible change; words name what the visitor gets, not the tech.
4. One orchestrated moment per switch (the wave). No scattered fade-up-on-scroll on every section.

## 8. Behaviour

### 8.1 Switching & the tile wave
- `/about` opens on Web development, or on `?p=N` (1–4) if given.
- Switcher: fixed pill below the Navbar, `nav` with `aria-current`. Full names ≥ 768 px, short names below (Web / Agents / Apps / Custom).
- Each page ends with a "Next: <name>" button (Custom software → wraps to Web development).
- Clicking a switcher item or Next: tile wave grows from the click point → swap specialty (React `flushSync`), scroll to top, update URL with `history.pushState('?p=N')` → label shows the specialty name → wave clears outward from the same point.
- Browser back/forward: URL change is detected; if it differs from what is shown, run the wave from screen centre.
- Clicks during a wave are ignored (component's `busy` guard).
- Tiles: ember `#ff6b1a`; label black. Timing target ≈ 2.2 s total (tile grow ~420 ms, label ~700 ms) — tunable constants.
- Reduced motion: instant swap, no label beat (built into the component).
- After swap, focus moves to the new page's `<h1>` (tabIndex −1) so keyboard and screen-reader users land in the right place.
- Each specialty page component is loaded with `next/dynamic` so only the visible one's code (and three.js) loads.

### 8.2 Web development — "Build a mini site"
Controls: **Name** (text, ≤ 24 chars, default "Juniper Coffee"), **Tagline** (text, ≤ 60 chars, default "Small-batch coffee, roasted every morning."), **Look** (4 palettes: Night, Paper, Ocean, Forest), **Motion** (entrance effect: Rise, Type, Blur, Split — replays on change), **3D object** (None, Orb, Knot, Pyramid). Preview controls: **Desktop / Phone** width toggle (animated resize), **Replay**.
Preview: browser frame with an address bar showing a slug of the name (`juniper-coffee.com`), a tiny nav, headline (name), tagline, a CTA button, and the 3D object. Orb/Knot = small three.js scene (lazy, ember-lit, drag to spin, auto-rotates, paused when off-screen); Pyramid = existing `PyramidAnimation`.
Below: **"Already have a site?"** — the add-ons list (name, one line, price) + bundle note, as rows not a card grid. CTA "Start a web project" → `/contact`.

### 8.3 Agentic workflows — "Build a voice agent"
Controls: **Business** (Dental clinic, Restaurant, Auto shop, Hair salon), **Agent name** (default "Ava"), **Voice** (Warm, Clear, Upbeat), **Jobs** it can do (checkboxes, at least one on): Book appointments (Restaurant: "Take reservations"), Answer questions, Take messages, Text confirmations. Button **Start test call**.
Preview: phone-call panel — call timer, agent name, live waveform while "speaking", transcript bubbles appearing line by line (caller vs agent), and a side log of what the agent did ("Checked open times", "Booked Thu 3:00 PM", "Texted confirmation"). Ends with a summary ("Handled in 0:48 · 1 booking · no staff time"). **Sound** toggle (off by default) reads lines aloud with `speechSynthesis`, rate/pitch from Voice.
The script is assembled from a per-business template plus the enabled jobs (e.g. bookings off → agent takes a message for a callback). Changing a control mid-call stops the call.
Below: **"More agents we build"** — reused `AGENT_CATEGORIES`, as compact rows. CTA "Plan an agent with us" → `/contact`.

### 8.4 Application development — "Tap through an app"
Controls: **Business** (Bakery → order ahead, Gym → book classes, Pet groomer → book a groom), **App name**, **Accent** (4 swatches), **Light / Dark**.
Preview: CSS phone handset running a working mini app with a bottom tab bar: Home (greeting + featured), Menu/Classes/Services list with Add/Book buttons (badge count on the cart tab), Cart/Bookings with Confirm → success screen, then a push-notification banner slides down ("Your order is ready at 8:15"). "Start over" resets. All data local.
Below: **"What ships with your app"** — iPhone and Android, sign-in and payments, push notifications, an admin dashboard. CTA "Start an app" → `/contact`.

### 8.5 Custom software — "Try a real tool"
An app window with tabs:
1. **Privacy scrubber** (actually works, default tab): editable text pre-filled with a sample customer email containing a name, email, phone, card number, street address. Output pane shows it cleaned live with redaction blocks; toggles for what to hide (emails, phone numbers, card numbers, addresses); a count ("Hid 2 emails, 1 phone number…"); **Copy cleaned text**. Note: "Runs in your browser. Nothing is sent anywhere."
2. **Scripts** — the reused scraper code typing into `EditTool`.
3. **Automations** — the reused draggable social-cleanup flow graph.
Below: a line of other things built (ad blockers, Discord bots, invoice generators, price trackers, file renamers…) and CTA "Describe your tool" → `/contact`.

## 9. Files

- **Add** `components/ui/tile-transition.tsx` — the pasted component, with the escaped `\!` typos fixed, rendered through a portal to `document.body`, z-[90], label weight 300.
- **Add** `components/specialties/` — `data.ts` (names, short names, copy), `SpecialtySwitcher.tsx`, `SpecialtyShell.tsx` (title/sentence/controls/preview layout + bottom CTA/Next), `WebDevSpecialty.tsx` (+ `ThreeObject.tsx`), `AgenticSpecialty.tsx`, `AppDevSpecialty.tsx`, `CustomSoftwareSpecialty.tsx` (+ moved graph/scraper code).
- **Rewrite** `app/about/page.tsx`.
- **Delete** `components/WebDevPractice.tsx`, `components/SoftwareEngineeringPractice.tsx`, `components/UiUxPracticeScene.tsx`, `components/PersonalToolsPractice.tsx` once their content has moved.
- Keep `components/EditTool.tsx`, `components/PyramidAnimation.tsx`, `components/TechStack.tsx` (compact marquee stays at the bottom), `components/Footer.tsx` (`mobileSlim`).

## 10. Builder's calls (made during design, not owner decisions)

- Approach 1 (single page + `?p=`), ember tiles, ~2.2 s wave, focus to `<h1>` after swap.
- Specific option lists (palettes, effects, 3D shapes, businesses, jobs, app types) and all copy.
- Sound off by default in the voice demo; speech uses the browser's built-in voices.
- three.js for Orb/Knot, lazy-loaded; Pyramid reuses the ASCII component.
- Add-ons, agents and "ships with" shown as rows, not card grids.
- Custom software's "something else" is a list + Contact link, not a free-text box that goes nowhere.

## 11. Verification

`npx tsc --noEmit`, `npx eslint app components`, `npm run build`; then run the dev server and check in a browser at desktop and 390 px width: every control on all four demos, the wave from switcher / Next / back button, reduced-motion behaviour, keyboard focus, and no console errors.
