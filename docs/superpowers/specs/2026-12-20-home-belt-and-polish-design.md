# Home Specialties belt + site polish — design

Date: 2026-12-20 · Size: small change (one new component, edits to existing pages)

## Why

The owner wants the home page to feel smoother and more alive: the 3D hero
arrives late and sits on a grey backdrop that doesn't match the black site, and
the "Menu" marquee is to be replaced by an interactive Specialties belt. The
rest is clean-up the owner listed directly.

## Approaches

1. **Adapt the owner's pasted conveyor-belt component (chosen).** It already
   does the moving belt, hover-to-stop, drag-to-spin, keyboard arrows and the
   plate-lifts-into-a-card click. Strip what doesn't fit (prices, "Add to
   order", pause/prev/next buttons, food photos, shadcn colour tokens).
2. A plain CSS marquee or card carousel — doesn't give the belt feel the owner
   asked for.
3. A three.js 3D carousel — heavier download on the home page, which is
   already carrying the Spline scene. No benefit over 1.

## What gets built

### Home — 3D hero
- Start loading the Spline scene as soon as the page mounts (drop the
  "wait until the browser is idle" delay on phones).
- Fade the scene in over ~0.6s once it's ready instead of popping in.
- On load, set the scene's backdrop to pure black (`setBackgroundColor`)
  so it matches every other page.

### Home — Specialties belt (replaces `Menu`)
- New `components/ui/sushi-conveyor-menu.tsx`, adapted from the owner's paste
  and renamed for the site (`SpecialtyBelt`), used by a new
  `components/HomeSpecialties.tsx` section.
- **4 items**, one per specialty, same order as /about: Web development,
  Agentic workflows, Application development, Custom software.
- Each plate: a dark disc with a ring in its own warm accent colour and a
  lucide icon in the centre — no photos, nothing extra to download.
- Belt spacing is widened for 4 plates so the loop reads as a belt, not a
  small turntable.
- Hover a plate: belt slows/stops, plate lifts, its name chip shows, and the
  caption under the belt shows the name + one line.
- Click a plate: it flies up into a centred card with the name and a 1–2
  sentence description. **No buttons** — no "add", no close button. Click
  anywhere outside or press Esc to close; the plate flies back.
- No pause / previous / next buttons under the belt. Drag and keyboard
  arrows still work.
- Section header keeps the site's style: kicker "▸ Specialties" + a short
  two-line heading.

### Home — "Build with us"
- Roughly halve the vertical padding and tighten the gaps between heading,
  text, button and email line; slightly smaller heading on large screens.

### Specialties page (/about)
- Web development: remove the "Already have a site?" add-ons section (and the
  now-unused add-ons data file).
- Remove the "Start a…" link from all four specialties (and the unused `cta`
  field).
- Remove the "Familiar with" tech marquee at the bottom.
- Page-switch wave: about twice as fast (tile 420ms → ~220ms, name 700ms →
  ~380ms) and near-black tiles with an ember name instead of bright orange.

### Contact
- Replace the custom "Socials / Based in / Before you write" strip with the
  standard site `Footer`, sitting at the very bottom like every other page.

## Not doing
- No links or buttons inside the belt's description card.
- No change to the Spline scene itself (shape, motion, colours of the orange).
- No Vercel deploy and no push unless the owner asks.

## Left to the builder
- Exact description wording for the four cards (based on the existing
  specialty sentences), icon choice, and accent colours (ember family).
- Exact spacing numbers for "Build with us".
