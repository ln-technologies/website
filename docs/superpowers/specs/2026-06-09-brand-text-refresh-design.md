# Brand Text Refresh — Design

**Date:** 2026-06-09
**Size:** Small (3 files, copy + markup only)
**Status:** Approved for planning

## Goal

Make the brand name explicit in the two places the user reads it first — the
header and the loading screen — and give the hero a sharper, on-brand tagline.

## Scope

Global (applies on all breakpoints). Three edits in three files. No layout,
data, or behavioral changes beyond the text/markup itself.

## Changes

### 1. Header wordmark — `components/Navbar.tsx`

The nav currently renders a deliberately compact wordmark:

```tsx
<span className="text-white font-medium text-sm tracking-[0.25em]">ln</span>
<span className="ml-0.5 text-ember">.</span>
```

Replace the `ln` text with the full **`LN Technologies`**, keeping the ember
`.` after it:

- Spell out `LN Technologies` in place of `ln`.
- Reduce tracking from `0.25em` to `~0.15em` so the longer name sits
  comfortably in the 64px (`h-16`) bar without crowding the nav links. Verify on
  the narrowest supported phone width (~360px) that it does not collide with the
  hamburger button.
- Keep the existing `onMouseEnter`/`onFocus` home-prefetch handlers and the
  `group` class untouched.

### 2. Loading screen — `components/LoadingScreen.tsx`

The loader's small wordmark line currently mirrors the nav:

```tsx
<p className="text-white/40 text-[10px] tracking-[0.25em] font-light">
  <span className="text-white">ln</span>
  <span className="text-ember">.</span>
</p>
<p className="text-white/30 text-[10px] tracking-[0.3em] font-light">
  ln(1) = 0
</p>
```

- Replace the `ln.` wordmark line with **`LN Technologies`** (white text; drop
  the standalone ember dot, or keep a trailing ember `.` for consistency with
  the nav — implementer's choice, match whichever reads cleaner at 10px).
- **Keep** the `ln(1) = 0` math easter-egg subline. It stays on-brand with the
  natural-log identity used elsewhere.
- The `LogoLoader` visual (orbiting ember ring + logo) is unchanged.

### 3. Hero eyebrow — `components/Hero.tsx`

Change the eyebrow copy above the headline:

```
ln — defined for x > 0   →   ln — we only take positive inputs
```

The line keeps its existing style (`text-ember text-[11px] font-medium
tracking-[0.3em] uppercase`). Note the source uses the HTML entity `&gt;` today;
the new copy has no special characters.

## Explicitly out of scope

- **Footer** (`components/Footer.tsx`) keeps its small `ln.` watermark and the
  `© 2026 LN Technologies` line. The user asked for header + loader only.
- Page `<title>` / metadata already read "LN Technologies" — unchanged.
- The lowercase `ln` oversized home-page watermark is unchanged.

## Verification

- Visual check of the nav wordmark at 360px, 768px, and desktop widths — no
  overlap, no wrap.
- Loader shows `LN Technologies` + `ln(1) = 0` on first load.
- Hero eyebrow reads `ln — we only take positive inputs`.
- `rg -n "ln — defined for x|defined for x > 0"` returns no matches in
  `app`/`components`.
