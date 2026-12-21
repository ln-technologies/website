"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { SPECIALTIES, nextIndex, type Specialty } from "./data";

// "Workbench" layout shared by every specialty: title + sentence + controls in a
// narrow left column, the live demo in the wide right column. DOM order is
// header → preview → controls so phones show the demo before its controls.
export default function SpecialtyShell({
  specialty,
  controls,
  preview,
  below,
  onNext,
}: {
  specialty: Specialty;
  controls: ReactNode;
  preview: ReactNode;
  below?: ReactNode;
  onNext: (e: React.MouseEvent<HTMLElement>) => void;
}) {
  const next = SPECIALTIES[nextIndex(SPECIALTIES.findIndex((s) => s.id === specialty.id))];

  return (
    <section className="mx-auto max-w-7xl px-6 pt-40 pb-20 sm:px-10">
      <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <header className="lg:col-start-1 lg:row-start-1">
          <h1
            tabIndex={-1}
            data-specialty-title={specialty.id}
            className="page-title focus:outline-none"
          >
            {specialty.name}
          </h1>
          <p className="page-copy mt-5 max-w-[34ch]">{specialty.sentence}</p>
        </header>

        <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">{preview}</div>

        <div className="space-y-6 lg:col-start-1 lg:row-start-2">{controls}</div>
      </div>

      {below && <div className="mt-24 border-t border-line pt-14">{below}</div>}

      <div className="mt-20 flex flex-wrap items-end justify-between gap-8">
        <Link
          href="/contact"
          className="inline-flex min-h-11 items-center rounded-full border border-white/20 px-5 text-sm text-white transition-colors hover:border-ember hover:text-ember"
        >
          {specialty.cta}
        </Link>
        <button type="button" onClick={onNext} className="group text-right focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember">
          <span className="block text-[13px] text-white/45">Next</span>
          <span className="block text-2xl font-light tracking-tight text-white transition-colors group-hover:text-ember sm:text-3xl">
            {next.name}
          </span>
        </button>
      </div>
    </section>
  );
}
