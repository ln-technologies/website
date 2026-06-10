# Brand Text Refresh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Spell out "LN Technologies" in the header and loading screen, and replace the hero eyebrow with "ln — we only take positive inputs".

**Architecture:** Three isolated copy/markup edits in three client components. No layout, state, or behavioral changes. Verified by lint, production build, and a visual check at phone + desktop widths.

**Tech Stack:** Next.js 16, React 19, Tailwind CSS 4, framer-motion.

**Spec:** `docs/superpowers/specs/2026-06-09-brand-text-refresh-design.md`

> **Note on testing:** This project has no unit-test runner (`package.json` scripts are `dev`/`build`/`start`/`lint`). Verification is `npm run lint`, `npm run build`, a `rg` grep assertion, and a visual check — that is the honest test surface for a copy change.

---

### Task 1: Brand text refresh

**Files:**
- Modify: `components/Navbar.tsx` (wordmark, ~lines 101–104)
- Modify: `components/LoadingScreen.tsx` (loader wordmark, ~lines 39–42)
- Modify: `components/Hero.tsx` (eyebrow, ~lines 59–61)

- [ ] **Step 1: Header wordmark → "LN Technologies"**

In `components/Navbar.tsx`, replace the wordmark span. Change the text from `ln`
to `LN Technologies` and tighten tracking so the longer name fits the 64px bar.

Find:
```tsx
          <span className="text-white font-medium text-sm tracking-[0.25em]">
            ln
          </span>
          <span className="ml-0.5 text-ember">.</span>
```
Replace with:
```tsx
          <span className="text-white font-medium text-sm tracking-[0.15em]">
            LN Technologies
          </span>
          <span className="ml-0.5 text-ember">.</span>
```

- [ ] **Step 2: Loading screen → "LN Technologies"**

In `components/LoadingScreen.tsx`, replace the `ln` text in the loader wordmark
line. Keep the trailing ember dot and keep the `ln(1) = 0` subline below it.

Find:
```tsx
        <p className="text-white/40 text-[10px] tracking-[0.25em] font-light">
          <span className="text-white">ln</span>
          <span className="text-ember">.</span>
        </p>
```
Replace with:
```tsx
        <p className="text-white/40 text-[10px] tracking-[0.25em] font-light">
          <span className="text-white">LN Technologies</span>
          <span className="text-ember">.</span>
        </p>
```

- [ ] **Step 3: Hero eyebrow copy**

In `components/Hero.tsx`, replace the eyebrow text (the `&gt;` entity goes away —
the new line has no special characters).

Find:
```tsx
            <p className="text-ember text-[11px] font-medium tracking-[0.3em] uppercase mb-5">
              ln — defined for x &gt; 0
            </p>
```
Replace with:
```tsx
            <p className="text-ember text-[11px] font-medium tracking-[0.3em] uppercase mb-5">
              ln — we only take positive inputs
            </p>
```

- [ ] **Step 4: Lint**

Run: `npm run lint`
Expected: PASS (no new errors/warnings).

- [ ] **Step 5: Production build**

Run: `npm run build`
Expected: build succeeds with no type errors.

- [ ] **Step 6: Grep assertion — old copy is gone**

Run: `rg -n "defined for x|>\s*ln<|>ln<" app components`
Expected: no match for `defined for x`. (The old eyebrow and bare `ln` wordmark
text are replaced; the footer's intentional `ln` watermark and the `ln(1) = 0`
subline are allowed to remain.)

- [ ] **Step 7: Visual check**

Run: `npm run dev`, open `http://localhost:3000`.
Confirm:
- Nav top-left reads `LN Technologies.` with no overlap with the nav links or
  hamburger at 360px, 768px, and full desktop width.
- First-load overlay shows `LN Technologies.` above `ln(1) = 0`.
- Hero eyebrow reads `LN — WE ONLY TAKE POSITIVE INPUTS` (uppercased by CSS).

- [ ] **Step 8: Commit**

```bash
git add components/Navbar.tsx components/LoadingScreen.tsx components/Hero.tsx
git commit -m "feat: spell out LN Technologies in header + loader, new hero eyebrow"
```

---

## Self-Review

- **Spec coverage:** Header wordmark (Step 1), loader (Step 2), hero eyebrow
  (Step 3) — all three spec changes covered. Footer left untouched per spec
  "out of scope".
- **Placeholders:** none — every edit shows exact find/replace code.
- **Consistency:** trailing ember `.` kept in both nav and loader for a
  consistent brand device; `ln(1) = 0` subline preserved per spec.
