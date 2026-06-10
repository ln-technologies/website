import Link from "next/link";
import SocialsStrip from "./Socials";
import { cn } from "@/lib/utils";

const cols = [
  {
    label: "Studio",
    items: [
      { label: "About", href: "/about" },
      { label: "Services", href: "/services" },
      { label: "Templates", href: "/templates" },
      { label: "FAQs", href: "/faqs" },
    ],
  },
  {
    label: "Connect",
    items: [
      { label: "Contact", href: "/contact" },
      { label: "Email", href: "mailto:info@larpn.dev" },
      { label: "+1 (571) 498-7499", href: "tel:+15714987499" },
    ],
  },
];

export default function Footer({
  showWordmark = false,
  mobileSlim = false,
}: {
  /** Render the oversized ln watermark below the footer. Used only on home. */
  showWordmark?: boolean;
  /** Below md, collapse to just the © + Privacy/Terms row. Used on /about. */
  mobileSlim?: boolean;
} = {}) {
  return (
    <footer
      className="relative bg-ink border-t border-white/10 pt-20"
      style={{
        // On iPhone, `viewportFit: cover` extends the page under the home
        // indicator. Without this, the bottom row hides behind the gesture
        // bar. max() keeps a comfortable 40px floor on desktop.
        paddingBottom: "max(2.5rem, env(safe-area-inset-bottom))",
      }}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-10">
        {/* top row */}
        <div
          className={cn(
            "grid-cols-1 sm:grid-cols-12 gap-12 pb-16 border-b border-white/10",
            mobileSlim ? "hidden md:grid" : "grid"
          )}
        >
          {/* wordmark + tagline + socials */}
          <div className="sm:col-span-6">
            <Link href="/" className="inline-block mb-6">
              <span className="text-white font-medium text-sm tracking-[0.25em]">
                ln
              </span>
              <span className="ml-0.5 text-ember">.</span>
            </Link>
            <p className="text-white/40 text-sm font-light leading-relaxed max-w-sm mb-7">
              We turn products into sums. Custom software, web apps, and refined
              interfaces for ambitious teams.
            </p>

            <SocialsStrip />
          </div>

          {/* link columns */}
          {cols.map((col) => (
            <div key={col.label} className="sm:col-span-3">
              <p className="text-white/40 text-[10px] tracking-[0.3em] uppercase mb-5 font-medium">
                {col.label}
              </p>
              <ul className="flex flex-col gap-3">
                {col.items.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="inline-flex items-center min-h-11 md:min-h-0 text-white/70 hover:text-ember text-sm font-light transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* bottom row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-10">
          <div className="flex items-center gap-5 flex-wrap">
            <p className="text-white/30 text-xs font-light tracking-wider">
              © 2026 LN Technologies — All rights reserved.
            </p>
            <span className="hidden sm:inline text-white/15">·</span>
            <Link
              href="/privacy"
              className="inline-flex items-center min-h-11 md:min-h-0 text-white/40 hover:text-ember text-xs font-light tracking-wider transition-colors"
            >
              Privacy
            </Link>
            <span className="hidden sm:inline text-white/15">·</span>
            <Link
              href="/terms"
              className="inline-flex items-center min-h-11 md:min-h-0 text-white/40 hover:text-ember text-xs font-light tracking-wider transition-colors"
            >
              Terms
            </Link>
          </div>
          <p
            className={cn(
              "text-white/30 text-xs font-light tracking-[0.25em] uppercase",
              mobileSlim && "hidden md:block"
            )}
          >
            Engineered in the dark.
          </p>
        </div>
      </div>

      {/* oversized wordmark — home page only */}
      {showWordmark && (
        <div className="overflow-hidden mt-12 pointer-events-none select-none">
          <p className="text-white/[0.04] text-[20vw] font-light leading-none text-center tracking-tighter">
            ln
          </p>
        </div>
      )}
    </footer>
  );
}
