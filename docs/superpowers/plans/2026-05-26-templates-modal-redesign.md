# Templates Modal Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the 8-placeholder template grid with 4 real templates; clicking a card opens a modal with a 2×2 screenshot grid, a live Preview link, and a Purchase CTA to `/contact`.

**Architecture:** All changes are isolated to two files — `app/templates/templates.ts` (data) and `app/templates/page.tsx` (UI). The modal is an inline component in `page.tsx`, controlled by a single `useState<Template | null>`. Images are served from `public/t[n]-pics/`.

**Tech Stack:** Next.js 16 App Router, React 19, Framer Motion (already installed), Tailwind CSS v4, `next/image`, `next/link`, lucide-react.

---

### Task 1: Move image folders into `public/`

Next.js only serves static files from `public/`. The four image folders are currently in the project root and must be moved.

**Files:**
- Move: `t1-pics/` → `public/t1-pics/`
- Move: `t2-pics/` → `public/t2-pics/`
- Move: `t3-pics/` → `public/t3-pics/`
- Move: `t4-pics/` → `public/t4-pics/`

- [ ] **Step 1: Move all four folders**

```powershell
Move-Item t1-pics public\t1-pics
Move-Item t2-pics public\t2-pics
Move-Item t3-pics public\t3-pics
Move-Item t4-pics public\t4-pics
```

- [ ] **Step 2: Verify files are reachable**

```powershell
Get-ChildItem public\t1-pics, public\t2-pics, public\t3-pics, public\t4-pics
```

Expected: 4 `.png` files in each folder named `1.png`, `2.png`, `3.png`, `4.png`.

- [ ] **Step 3: Commit**

```bash
git add public/t1-pics public/t2-pics public/t3-pics public/t4-pics
git commit -m "feat: add template screenshot assets to public/"
```

---

### Task 2: Rewrite `templates.ts`

Replace all 8 placeholder entries with 4 real entries. Add `originalPrice` and `pics` to the type. Simplify/remove the theme filter infrastructure since it is no longer used.

**Files:**
- Modify: `app/templates/templates.ts`

- [ ] **Step 1: Replace the entire file contents**

```ts
export type Template = {
  slug: string;
  name: string;
  description: string;
  cover: string;
  pics: string[];
  previewUrl: string;
  price: number;
  originalPrice: number;
};

export const templates: Template[] = [
  {
    slug: "civicbase",
    name: "CivicBase",
    description:
      "Built for non-profits and organizations with rich video libraries and content directories.",
    cover: "/t1-pics/1.png",
    pics: ["/t1-pics/1.png", "/t1-pics/2.png", "/t1-pics/3.png", "/t1-pics/4.png"],
    previewUrl: "https://template-1-lime.vercel.app/",
    price: 89.99,
    originalPrice: 112.49,
  },
  {
    slug: "atelier",
    name: "Atelier",
    description:
      "Finance, consultation & training platform with a structured, trust-building layout.",
    cover: "/t2-pics/1.png",
    pics: ["/t2-pics/1.png", "/t2-pics/2.png", "/t2-pics/3.png", "/t2-pics/4.png"],
    previewUrl: "https://template-2-9d1ow3q3y-omar-hs-projects-cf8ee844.vercel.app/",
    price: 99.99,
    originalPrice: 124.99,
  },
  {
    slug: "landmark",
    name: "Landmark",
    description:
      "Real estate & property listings template with gallery-first design and lead capture.",
    cover: "/t3-pics/1.png",
    pics: ["/t3-pics/1.png", "/t3-pics/2.png", "/t3-pics/3.png", "/t3-pics/4.png"],
    previewUrl: "https://template-3-wheat-omega.vercel.app/",
    price: 119.99,
    originalPrice: 149.99,
  },
  {
    slug: "luminary",
    name: "Luminary",
    description:
      "Creative studio & personal brand template with bold visuals and portfolio sections.",
    cover: "/t4-pics/1.png",
    pics: ["/t4-pics/1.png", "/t4-pics/2.png", "/t4-pics/3.png", "/t4-pics/4.png"],
    previewUrl: "https://template-4-pink.vercel.app/#/",
    price: 99.99,
    originalPrice: 124.99,
  },
];
```

- [ ] **Step 2: Confirm TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors related to `templates.ts`.

- [ ] **Step 3: Commit**

```bash
git add app/templates/templates.ts
git commit -m "feat: replace placeholder templates with 4 real entries"
```

---

### Task 3: Rewrite `page.tsx` — grid + card

Remove search/filter UI. Render a 2-col grid of clickable cards. Each card shows the cover image, name, description, and a price row with the original price struck-through and the sale price in ember. Clicking a card sets `selected` state.

**Files:**
- Modify: `app/templates/page.tsx`

- [ ] **Step 1: Replace the entire file with the new grid-only version (no modal yet)**

```tsx
"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import Footer from "@/components/Footer";
import { templates, type Template } from "./templates";

export default function TemplatesPage() {
  const [selected, setSelected] = useState<Template | null>(null);

  return (
    <>
      <main className="bg-ink min-h-screen">
        <section className="max-w-7xl mx-auto px-6 sm:px-10 pt-32 pb-24">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="mb-12"
          >
            <p className="text-ember text-[11px] tracking-[0.3em] uppercase mb-5 font-medium">
              ▸ Templates
            </p>
            <h1 className="text-white text-4xl sm:text-6xl font-light tracking-tight leading-[1.08]">
              Templates.
              <br />
              <span className="text-white/35 italic">
                Ready to ship. Tuned to you.
              </span>
            </h1>
            <p className="text-white/40 text-sm font-light leading-relaxed mt-6 max-w-xl">
              Built once, sharpened endlessly. Drop one onto your domain and
              I&apos;ll re-skin it in your brand — usually within a week.
            </p>
          </motion.div>

          {/* Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {templates.map((tpl, i) => (
              <motion.div
                key={tpl.slug}
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.5,
                  delay: 0.08 * i,
                  ease: [0.22, 1, 0.36, 1],
                }}
                onClick={() => setSelected(tpl)}
                className="group relative rounded-2xl border border-white/[0.07] bg-gradient-to-b from-white/[0.025] to-transparent overflow-hidden hover:border-ember/30 transition-colors cursor-pointer"
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <Image
                    src={tpl.cover}
                    alt={tpl.name}
                    fill
                    sizes="(max-width: 640px) 100vw, 50vw"
                    className="object-cover opacity-60 group-hover:opacity-80 group-hover:scale-[1.02] transition-all duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                </div>

                <div className="p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h3 className="text-white text-lg font-normal tracking-tight">
                      {tpl.name}
                    </h3>
                    <div className="shrink-0 flex flex-col items-end gap-0.5">
                      <span className="text-white/35 text-xs line-through">
                        ${tpl.originalPrice.toFixed(2)}
                      </span>
                      <span className="text-ember text-sm font-light">
                        ${tpl.price.toFixed(2)}
                      </span>
                    </div>
                  </div>
                  <p className="text-white/45 text-sm font-light leading-relaxed">
                    {tpl.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
```

- [ ] **Step 2: Start the dev server and verify the grid renders**

```bash
npm run dev
```

Open `http://localhost:3000/templates`. You should see 4 cards in a 2-col grid on desktop. Clicking a card does nothing visible yet (state is set but modal doesn't exist). No TypeScript errors in terminal.

- [ ] **Step 3: Commit**

```bash
git add app/templates/page.tsx
git commit -m "feat: replace template grid with 4-card 2-col layout, wire selected state"
```

---

### Task 4: Add the modal to `page.tsx`

Add the `AnimatePresence`-wrapped modal below the grid. The modal shows the 2×2 screenshot grid, name, description, price row (with 25% OFF badge), Preview button, and Purchase button.

**Files:**
- Modify: `app/templates/page.tsx`

- [ ] **Step 1: Replace the entire file with the version that includes the modal**

```tsx
"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { X, ArrowUpRight } from "lucide-react";
import Footer from "@/components/Footer";
import { templates, type Template } from "./templates";

export default function TemplatesPage() {
  const [selected, setSelected] = useState<Template | null>(null);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  return (
    <>
      <main className="bg-ink min-h-screen">
        <section className="max-w-7xl mx-auto px-6 sm:px-10 pt-32 pb-24">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="mb-12"
          >
            <p className="text-ember text-[11px] tracking-[0.3em] uppercase mb-5 font-medium">
              ▸ Templates
            </p>
            <h1 className="text-white text-4xl sm:text-6xl font-light tracking-tight leading-[1.08]">
              Templates.
              <br />
              <span className="text-white/35 italic">
                Ready to ship. Tuned to you.
              </span>
            </h1>
            <p className="text-white/40 text-sm font-light leading-relaxed mt-6 max-w-xl">
              Built once, sharpened endlessly. Drop one onto your domain and
              I&apos;ll re-skin it in your brand — usually within a week.
            </p>
          </motion.div>

          {/* Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {templates.map((tpl, i) => (
              <motion.div
                key={tpl.slug}
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.5,
                  delay: 0.08 * i,
                  ease: [0.22, 1, 0.36, 1],
                }}
                onClick={() => setSelected(tpl)}
                className="group relative rounded-2xl border border-white/[0.07] bg-gradient-to-b from-white/[0.025] to-transparent overflow-hidden hover:border-ember/30 transition-colors cursor-pointer"
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <Image
                    src={tpl.cover}
                    alt={tpl.name}
                    fill
                    sizes="(max-width: 640px) 100vw, 50vw"
                    className="object-cover opacity-60 group-hover:opacity-80 group-hover:scale-[1.02] transition-all duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                </div>

                <div className="p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h3 className="text-white text-lg font-normal tracking-tight">
                      {tpl.name}
                    </h3>
                    <div className="shrink-0 flex flex-col items-end gap-0.5">
                      <span className="text-white/35 text-xs line-through">
                        ${tpl.originalPrice.toFixed(2)}
                      </span>
                      <span className="text-ember text-sm font-light">
                        ${tpl.price.toFixed(2)}
                      </span>
                    </div>
                  </div>
                  <p className="text-white/45 text-sm font-light leading-relaxed">
                    {tpl.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      </main>
      <Footer />

      {/* Modal */}
      <AnimatePresence>
        {selected && (
          <>
            {/* Backdrop */}
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setSelected(null)}
              className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
            />

            {/* Panel */}
            <motion.div
              key="panel"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
            >
              <div className="relative bg-[#0f0f0f] border border-white/[0.08] rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto pointer-events-auto">
                {/* Close */}
                <button
                  onClick={() => setSelected(null)}
                  aria-label="Close"
                  className="absolute top-4 right-4 z-10 p-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-white/60 hover:text-white transition-colors"
                >
                  <X size={16} />
                </button>

                {/* 2×2 image grid */}
                <div className="grid grid-cols-2 gap-1 rounded-t-2xl overflow-hidden">
                  {selected.pics.map((src, idx) => (
                    <div key={idx} className="relative aspect-[16/10] overflow-hidden">
                      <Image
                        src={src}
                        alt={`${selected.name} screenshot ${idx + 1}`}
                        fill
                        sizes="(max-width: 640px) 50vw, 384px"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>

                {/* Body */}
                <div className="p-6 sm:p-8">
                  <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                    <h2 className="text-white text-2xl font-normal tracking-tight">
                      {selected.name}
                    </h2>
                    <div className="flex items-center gap-2">
                      <span className="text-white/35 text-sm line-through">
                        ${selected.originalPrice.toFixed(2)}
                      </span>
                      <span className="text-ember text-lg font-light">
                        ${selected.price.toFixed(2)}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-ember/15 border border-ember/30 text-ember text-[10px] tracking-[0.2em] uppercase font-medium">
                        25% OFF
                      </span>
                    </div>
                  </div>

                  <p className="text-white/50 text-sm font-light leading-relaxed mb-8">
                    {selected.description}
                  </p>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <a
                      href={selected.previewUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full border border-white/[0.15] text-white/70 hover:text-white hover:border-white/30 text-sm font-light tracking-wide transition-colors"
                    >
                      Preview
                      <ArrowUpRight size={14} />
                    </a>
                    <Link
                      href="/contact"
                      className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-ember hover:bg-ember-soft text-white text-sm font-medium tracking-wide transition-colors"
                    >
                      Purchase
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
```

- [ ] **Step 2: Verify in browser**

With `npm run dev` running, open `http://localhost:3000/templates`:
- Click any card — modal opens with 2×2 image grid, name, struck-through original price, ember sale price, 25% OFF badge, Preview and Purchase buttons.
- Click backdrop or X — modal closes with fade/scale exit.
- Press `Escape` — modal closes.
- Preview button opens the live site in a new tab.
- Purchase button navigates to `/contact`.
- Mobile (DevTools → 390px): images stack 2×2 smaller, buttons stack full-width.
- No console errors, no TypeScript errors.

- [ ] **Step 3: Commit**

```bash
git add app/templates/page.tsx
git commit -m "feat: add template detail modal with 2x2 screenshots, preview and purchase CTAs"
```
