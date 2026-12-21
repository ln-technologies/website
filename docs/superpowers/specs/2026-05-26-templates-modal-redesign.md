# Templates Page — Modal Detail Redesign

## Overview

Replace the current 8-placeholder template grid with 4 real templates. Clicking a card opens a modal overlay showing 4 local screenshots, a live preview link, and a purchase CTA that routes to the contact form.

## Data Layer (`app/templates/templates.ts`)

- Trim to exactly 4 `Template` entries.
- Add two fields to the `Template` type:
  - `originalPrice: number` — pre-discount price (current price × 1.25, shown struck-through)
  - `pics: string[]` — array of 4 absolute public paths, e.g. `["/t1-pics/1.png", …, "/t1-pics/4.png"]`
- Remove the `comingSoon` field (no longer needed).
- Simplify or remove the `THEMES` array and `TemplateTheme` union since filtering is gone.

### Template entries

| Slug | Name | Description | Price | Original |
|------|------|-------------|-------|----------|
| `civicbase` | CivicBase | Built for non-profits and organizations with rich video libraries and content directories. | $89.99 | $112.49 |
| `atelier` | Atelier | Finance, consultation & training platform with a structured, trust-building layout. | $99.99 | $124.99 |
| `landmark` | Landmark | Real estate & property listings template with gallery-first design and lead capture. | $119.99 | $149.99 |
| `luminary` | Luminary | Creative studio & personal brand template with bold visuals and portfolio sections. | $99.99 | $124.99 |

Preview URLs:
- CivicBase: `https://template-1-lime.vercel.app/`
- Atelier: `https://template-2-9d1ow3q3y-omar-hs-projects-cf8ee844.vercel.app/`
- Landmark: `https://template-3-wheat-omega.vercel.app/`
- Luminary: `https://template-4-pink.vercel.app/#/`

Images: `/t1-pics/1.png` … `/t4-pics/4.png` (PNGs already placed in project root public folder).

## Page (`app/templates/page.tsx`)

### Removed
- Search bar input
- Theme filter pills
- All references to `THEMES`, `query`, `activeTheme` state

### Grid
- Single `filtered` → `templates` (no filtering needed, just map all 4)
- Desktop: `grid-cols-2`, mobile: `grid-cols-1`
- Cards are fully clickable (`cursor-pointer`, `onClick` sets `selected` state)

### Card
- Cover image: `/t[n]-pics/1.png` (first pic as cover)
- Name + description
- Price row: `originalPrice` struck-through in `text-white/40`, `price` in `text-ember`
- No inline Preview link — removed in favour of modal

### State
```ts
const [selected, setSelected] = useState<Template | null>(null);
```
Opening: `setSelected(tpl)` on card click.  
Closing: `setSelected(null)` on backdrop click, X button, or `Escape` keydown.

## Modal

- **Backdrop**: `fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4`
- **Panel**: `relative bg-[#0f0f0f] border border-white/[0.08] rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto`
- **Close button**: absolute top-right, `X` icon, `onClick={()=>setSelected(null)}`
- **Escape key**: `useEffect` adds `keydown` listener, removes on cleanup

### Modal layout (top → bottom)
1. **2×2 image grid** — `grid grid-cols-2 gap-1`, each cell `aspect-[16/10] relative overflow-hidden`, `Image fill object-cover`
2. **Body** (padded): name (`text-white text-2xl`), description (`text-white/50 text-sm`), price row
3. **Price row**: `<span className="line-through text-white/35">${originalPrice}</span>` + `<span className="text-ember">${price}</span>` + `<span className="text-ember text-xs">25% OFF</span>`
4. **CTA row**: two buttons side by side (stacked on mobile via `flex-col sm:flex-row`)
   - **Preview** — ghost button, `target="_blank"` to `previewUrl`
   - **Purchase** — filled ember button, `href="/contact"`

## Animations

- Modal entrance: `motion.div` with `initial={{opacity:0, scale:0.96}}`, `animate={{opacity:1, scale:1}}`, `exit={{opacity:0, scale:0.96}}`, duration 0.2s
- Wrap modal + backdrop in `<AnimatePresence>` so exit animation plays on close

## What does NOT change

- Navbar (lives in layout)
- Footer
- Overall page header copy
- Brand colours, font weights, spacing conventions
