"use client";

import { useRef, type MouseEvent } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight, LockKeyhole } from "lucide-react";
import { cn } from "@/lib/utils";
import { categories, type WorkItem } from "./categories";
import WebsiteGallery from "./WebsiteGallery";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const ease = [0.22, 1, 0.36, 1] as const;
const spring = { stiffness: 140, damping: 28, restDelta: 0.001 };

type Entry = WorkItem & { category: string };

// Newest first. Upcoming work leads, then year-month, then year-only dates,
// which sort after the months of their year ("2025" < "2025-03").
// The sort is stable, so ties keep their order in categories.ts.
const sortKey = (entry: Entry) => (entry.comingSoon ? "9999" : entry.date ?? "");
const entries: Entry[] = categories
  .flatMap(({ name, items }) => items.map((item) => ({ ...item, category: name })))
  .sort((a, b) => (sortKey(a) < sortKey(b) ? 1 : sortKey(a) > sortKey(b) ? -1 : 0));

// Undated, upcoming work belongs to the newest year.
const latestYear = entries.find((entry) => entry.date)!.date!.slice(0, 4);
const yearOf = (entry: Entry) => entry.date?.slice(0, 4) ?? latestYear;
const years = [...new Set(entries.map(yearOf))].map((year) => ({
  year,
  items: entries.filter((entry) => yearOf(entry) === year),
}));

const plural = (count: number) => `${count} ${count === 1 ? "project" : "projects"}`;

function jumpTo(event: MouseEvent<HTMLAnchorElement>, year: string) {
  const section = document.getElementById(`year-${year}`);
  if (!section) return;
  event.preventDefault();
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  section.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  window.history.replaceState(null, "", `#year-${year}`);
  document.getElementById(`year-${year}-title`)?.focus({ preventScroll: true });
}

const rise = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease } },
};

function Intro() {
  return (
    <motion.header
      initial="hidden"
      animate="show"
      variants={{ show: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } } }}
      className="grid lg:grid-cols-[minmax(0,1fr)_20rem] gap-14 lg:gap-24 lg:items-end pb-16 sm:pb-20 lg:border-b border-white/10"
    >
      <div>
        <motion.h1 variants={rise} className="page-title">
          Work, year by year.
        </motion.h1>
        <motion.p variants={rise} className="page-copy mt-6 max-w-[58ch]">
          Everything we&apos;ve built since 2024, from early experiments to sites
          for paying clients. Websites, Chrome extensions, AI tools and a few
          games, each one teaching us something we carried into the next. Every
          year below has its own timeline, newest work first. Select a project to
          open it.
        </motion.p>
      </div>
      <motion.nav variants={rise} aria-label="Jump to a year">
        <ol className="border-b border-white/10">
          {years.map(({ year, items }) => (
            <li key={year} className="border-t border-white/10">
              <a
                href={`#year-${year}`}
                onClick={(event) => jumpTo(event, year)}
                className="group flex items-center min-h-14 outline-none focus-visible:bg-white/5"
              >
                <span className="text-2xl font-light tracking-tight tabular-nums transition-colors duration-300 group-hover:text-ember-soft">
                  {year}
                </span>
                <span aria-hidden className="relative mx-5 h-px flex-1 overflow-hidden bg-white/10">
                  <span className="absolute inset-0 origin-left scale-x-0 bg-ember transition-transform duration-500 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100" />
                </span>
                <span className="text-sm text-white/55">{plural(items.length)}</span>
              </a>
            </li>
          ))}
        </ol>
      </motion.nav>
    </motion.header>
  );
}

function Status({ entry }: { entry: Entry }) {
  if (entry.comingSoon) return <span className="text-xs text-white/60 border border-white/20 rounded-full px-2.5 py-0.5">In progress</span>;
  if (entry.status === "active") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-ember-soft">
        <span aria-hidden className="size-1.5 rounded-full bg-ember" /> Active
      </span>
    );
  }
  if (entry.status === "private") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-white/60">
        <LockKeyhole aria-hidden size={13} /> Private
      </span>
    );
  }
  return null;
}

function Row({ entry, year, last }: { entry: Entry; year: string; last: boolean }) {
  const { title, subtitle, href, category, gallery, date } = entry;
  const reduce = useReducedMotion();
  const dot = useRef<HTMLSpanElement>(null);
  // Lights up as the year's ember line reaches this project.
  const { scrollYProgress } = useScroll({ target: dot, offset: ["center 72%", "center 68%"] });
  const lit = useSpring(scrollYProgress, spring);
  const dotScale = useTransform(lit, [0, 1], [0.3, 1]);
  const monthColor = useTransform(lit, [0, 1], ["rgba(255,255,255,0.55)", "rgb(255,138,61)"]);
  const month = date?.split("-")[1];

  return (
    <motion.li
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.6, ease }}
      className="relative grid grid-cols-[3.75rem_minmax(0,1fr)] sm:grid-cols-[5rem_minmax(0,1fr)]"
    >
      <motion.time
        dateTime={date}
        style={{ color: reduce ? "rgb(255,138,61)" : monthColor }}
        className="absolute left-0 top-[2.125rem] sm:top-[2.75rem] -translate-y-1/2 text-xs sm:text-sm tabular-nums"
      >
        {entry.comingSoon ? "Soon" : month ? months[Number(month) - 1] : year}
      </motion.time>
      <div className="col-start-2 relative pl-6 sm:pl-10">
        <span
          ref={dot}
          aria-hidden
          className={cn(
            "absolute left-0 top-[2.125rem] sm:top-[2.75rem] -translate-x-1/2 -translate-y-1/2 size-[11px] rounded-full border bg-ink",
            entry.comingSoon ? "border-dashed border-ember-soft" : "border-white/35"
          )}
        >
          {!entry.comingSoon && (
            <motion.span
              className="absolute -inset-px rounded-full bg-ember shadow-[0_0_14px_#ff6b1a]"
              style={reduce ? undefined : { opacity: lit, scale: dotScale }}
            />
          )}
        </span>
        <div
          className={cn(
            "group relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-5 sm:flex sm:gap-6 sm:py-7",
            !last && "border-b border-white/[0.08]"
          )}
        >
          <div className="min-w-0 sm:flex-1">
            <h3 className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xl sm:text-2xl font-light tracking-tight">
              {href ? (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="outline-none transition-colors duration-300 group-hover:text-ember-soft after:absolute after:inset-0 after:rounded-lg focus-visible:after:outline-2 focus-visible:after:outline-ember"
                >
                  {title}
                </a>
              ) : title}
              <Status entry={entry} />
            </h3>
            <p className="mt-1.5 text-sm font-light text-white/60">{subtitle}</p>
            <p className="mt-1 text-sm font-light text-white/50 md:hidden">{category}</p>
          </div>
          {gallery && href && (
            <div className="relative z-10 row-start-2 col-start-1 flex">
              <WebsiteGallery title={title} folder={gallery} href={href} />
            </div>
          )}
          <p className="hidden md:block w-40 shrink-0 text-sm font-light text-white/50">{category}</p>
          {href ? (
            <span
              aria-hidden
              className="row-start-1 col-start-2 grid size-10 shrink-0 place-items-center rounded-full border border-white/15 text-white/70 transition-colors duration-300 group-hover:border-ember group-hover:bg-ember group-hover:text-black"
            >
              <ArrowUpRight size={17} className="transition-transform duration-300 group-hover:rotate-45" />
            </span>
          ) : (
            <span aria-hidden className="row-start-1 col-start-2 size-10 shrink-0" />
          )}
        </div>
      </div>
    </motion.li>
  );
}

function Year({ year, items }: { year: string; items: Entry[] }) {
  const reduce = useReducedMotion();
  const list = useRef<HTMLOListElement>(null);
  // The ember line's tip follows a point 70% down the screen.
  const { scrollYProgress } = useScroll({ target: list, offset: ["start 70%", "end 70%"] });
  const progress = useSpring(scrollYProgress, spring);

  return (
    <section
      id={`year-${year}`}
      aria-labelledby={`year-${year}-title`}
      className="scroll-mt-20 grid lg:grid-cols-[15rem_minmax(0,1fr)] gap-6 lg:gap-16 py-14 sm:py-24 border-b border-white/10 last:border-b-0"
    >
      <div className="lg:sticky lg:top-28 self-start">
        <h2
          id={`year-${year}-title`}
          tabIndex={-1}
          className="overflow-hidden outline-none text-6xl sm:text-7xl lg:text-8xl font-extralight leading-[1.05] tracking-[-0.05em] tabular-nums"
        >
          <motion.span
            className="block"
            initial={{ y: "100%" }}
            whileInView={{ y: 0 }}
            viewport={{ once: true, margin: "0px 0px -10% 0px" }}
            transition={{ duration: 0.9, ease }}
          >
            {year}
          </motion.span>
        </h2>
        <p className="mt-3 text-sm text-white/60">{plural(items.length)}</p>
        <div aria-hidden className="mt-5 hidden lg:block h-px w-24 bg-white/10">
          <motion.div className="h-full origin-left bg-ember" style={{ scaleX: reduce ? 1 : progress }} />
        </div>
      </div>
      <ol ref={list} className="relative">
        <span aria-hidden className="absolute top-[2.125rem] sm:top-[2.75rem] bottom-0 left-[3.75rem] sm:left-[5rem] w-px bg-white/10" />
        <motion.span
          aria-hidden
          className="absolute top-[2.125rem] sm:top-[2.75rem] bottom-0 left-[3.75rem] sm:left-[5rem] w-px origin-top bg-gradient-to-b from-ember-soft to-ember"
          style={{ scaleY: reduce ? 1 : progress }}
        />
        {items.map((entry, i) => (
          <Row
            key={`${entry.category}-${entry.title}`}
            entry={entry}
            year={year}
            last={i === items.length - 1}
          />
        ))}
      </ol>
    </section>
  );
}

export default function WorkTimeline() {
  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-10 pt-28 sm:pt-36 pb-12 sm:pb-16">
      <Intro />
      {years.map(({ year, items }) => (
        <Year key={year} year={year} items={items} />
      ))}
    </div>
  );
}
