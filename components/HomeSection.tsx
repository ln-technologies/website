import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

// A written home-page section: heading on the left, one paragraph and a link
// on the right (stacked on phones).
export default function HomeSection({
  id,
  title,
  link,
  children,
}: {
  id: string;
  title: string;
  link: { href: string; label: string };
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="relative bg-ink border-t border-white/5 py-24 sm:py-32"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-10 grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <h2
          id={`${id}-title`}
          className="text-3xl sm:text-5xl font-light leading-[1.1] tracking-tight"
        >
          {title}
        </h2>
        <div>
          <p className="max-w-[62ch] text-lg sm:text-xl font-light leading-relaxed text-white/70 text-pretty">
            {children}
          </p>
          <Link
            href={link.href}
            className="group mt-8 inline-flex min-h-11 items-center gap-2 border-b border-white/20 text-sm text-white transition-colors hover:border-ember hover:text-ember"
          >
            {link.label}
            <ArrowUpRight
              size={15}
              aria-hidden
              className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
