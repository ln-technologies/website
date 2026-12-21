"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, CalendarDays, ChevronLeft, ChevronRight, LockKeyhole } from "lucide-react";
import { cn } from "@/lib/utils";
import { categories, workTypes, type WorkType } from "./categories";
import WebsiteGallery from "./WebsiteGallery";
import styles from "./timeline.module.css";

const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const allEntries = categories.flatMap(({ name, type, items }) =>
  items.map((item) => ({ ...item, category: name, type }))
).sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));

type Filter = "All" | WorkType;
const filters: Filter[] = ["All", ...workTypes];

function timelineFor(filter: Filter) {
  const entries = allEntries.filter((item) => filter === "All" || item.type === filter);
  const periods = [...new Set(entries.flatMap(({ date }) => date ? [date] : []))];
  const years = [...new Set(periods.map((date) => date.slice(0, 4)))];
  return { entries, periods, years };
}

type Timeline = ReturnType<typeof timelineFor>;

function Calendar({ period, onSelect, timeline }: {
  period: string;
  onSelect: (date: string) => void;
  timeline: Timeline;
}) {
  const { entries, periods, years } = timeline;
  const [year, month] = period.split("-");
  const index = years.indexOf(year);
  const count = entries.filter((entry) => entry.date?.startsWith(year)).length;

  function changeYear(year: string) {
    const date = periods.find((value) => value.startsWith(year));
    if (!date) return;
    onSelect(date);
    if (window.matchMedia("(min-width: 900px)").matches) {
      document.getElementById(`work-${date}`)?.scrollIntoView();
    }
  }

  return (
    <nav aria-label="Project calendar" className={styles.dial}>
      <div className={styles.ticks} aria-hidden />
      <div
        aria-hidden
        className={styles.orbit}
        style={{ transform: `rotate(${(Number(month || 1) - 1) * 30}deg)` }}
        data-year-only={!month}
      />
      {months.map((name, i) => {
        const date = `${year}-${String(i + 1).padStart(2, "0")}`;
        const angle = (i * Math.PI) / 6;
        const label = name.slice(0, 3);
        return (
          <div
            key={name}
            className={styles.month}
            style={{
              left: (50 + 44 * Math.sin(angle)).toFixed(4) + "%",
              top: (50 - 44 * Math.cos(angle)).toFixed(4) + "%",
            }}
          >
            {periods.includes(date) ? (
              <a
                href={`#work-${date}`}
                aria-label={`${name} ${year}`}
                aria-current={period === date ? "date" : undefined}
                onClick={() => onSelect(date)}
              >
                {label}
              </a>
            ) : <span aria-hidden>{label}</span>}
          </div>
        );
      })}
      <div className="relative flex items-center justify-center">
        <button
          type="button"
          aria-label="Previous year"
          disabled={!years[index + 1]}
          onClick={() => changeYear(years[index + 1])}
          className={styles.arrow}
        >
          <ChevronLeft size={19} />
        </button>
        <div aria-live="polite" className="text-center">
          <div className="text-[12cqw] tracking-tighter font-light leading-none tabular-nums">{year}</div>
          <div className="mt-2 text-[10px] uppercase tracking-[0.2em] text-white/60">
            {count} {count === 1 ? "entry" : "entries"}
          </div>
        </div>
        <button
          type="button"
          aria-label="Next year"
          disabled={!years[index - 1]}
          onClick={() => changeYear(years[index - 1])}
          className={styles.arrow}
        >
          <ChevronRight size={19} />
        </button>
      </div>
    </nav>
  );
}

function Project({ entry }: { entry: typeof allEntries[number] }) {
  const { title, subtitle, href, category, status } = entry;
  const content = (
    <>
      <div className="min-w-0">
        <h3 className="text-xl sm:text-2xl lg:text-[1.7rem] font-light leading-tight tracking-tight group-hover:text-ember-soft transition-colors">
          {title}
        </h3>
        <p className="text-white/55 font-light text-sm mt-2">
          {subtitle}
          <span className="hidden sm:inline text-white/35 mx-2">/</span>
          <span className="block sm:inline mt-1 text-white/50">{category}</span>
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {status === "active" && <span className="text-ember text-xs">Active</span>}
        {status === "private" && (
          <span className="flex items-center gap-1.5 text-xs text-white/55"><LockKeyhole size={14} /> Private</span>
        )}
        {href && <ArrowUpRight aria-hidden size={19} className="text-white/50 group-hover:text-ember group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />}
      </div>
    </>
  );
  const layout = "flex flex-1 justify-between items-center gap-3 min-w-0 py-6 sm:py-8";
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cn(layout, "group")}>
      {content}
    </a>
  ) : <div className={layout}>{content}</div>;
}

export default function WorkTimeline() {
  const [filter, setFilter] = useState<Filter>("All");
  const timeline = timelineFor(filter);
  const { entries, periods, years } = timeline;
  const [period, setPeriod] = useState(periods[0]);
  const list = useRef<HTMLDivElement>(null);

  function selectFilter(next: Filter) {
    if (next === filter) return;
    setFilter(next);
    setPeriod(timelineFor(next).periods[0]);
    const { hash, pathname, search } = window.location;
    if (hash.startsWith("#work-") || hash === "#calendar") {
      window.history.replaceState(null, "", pathname + search);
    }
    window.scrollTo({ top: 0 });
  }

  useEffect(() => {
    const rows = Array.from(list.current!.querySelectorAll<HTMLElement>("[data-period]"));
    function syncCalendar() {
      // Keep a manually selected year while the mobile dial is above the list.
      let date: string | undefined;
      for (const row of rows) {
        if (row.getBoundingClientRect().top > window.innerHeight * 0.3) break;
        date = row.dataset.period!;
      }
      if (date) setPeriod(date);
    }
    syncCalendar();
    window.addEventListener("scroll", syncCalendar, { passive: true });
    window.addEventListener("resize", syncCalendar);
    return () => {
      window.removeEventListener("scroll", syncCalendar);
      window.removeEventListener("resize", syncCalendar);
    };
  }, [filter]);

  return (
    <section className="max-w-7xl mx-auto px-6 sm:px-10 pt-24 sm:pt-32 pb-24 grid min-[900px]:grid-cols-[40%_1fr] gap-12 lg:gap-20">
      <div id="calendar" className="min-[900px]:sticky top-24 self-start scroll-mt-24">
        <h1 className="page-title text-center">
          Work <span className="italic">timeline.</span>
        </h1>
        <div role="group" aria-label="Filter work" className="mt-5 flex justify-center gap-3 sm:gap-5 min-[900px]:gap-3 lg:gap-5">
          {filters.map((type) => (
            <button
              key={type}
              type="button"
              aria-pressed={type === filter}
              onClick={() => selectFilter(type)}
              className={cn(
                "min-h-11 border-b text-xs sm:text-sm min-[900px]:text-xs lg:text-sm transition-colors cursor-pointer",
                type === filter ? "text-ember-soft border-ember" : "text-white/60 border-transparent hover:text-white"
              )}
            >
              {type}
            </button>
          ))}
        </div>
        <Calendar timeline={timeline} period={period} onSelect={setPeriod} />
        <p className="text-center text-xs text-white/55">
          {periods.some((date) => date.includes("-"))
            ? "Select a highlighted month to jump to its work."
            : "Only the year was recorded for these projects."}
        </p>
      </div>
      <div ref={list} className="min-w-0">
        {[...years, "Coming soon"].map((year) => {
          const group = entries.filter((item) => item.date ? item.date.startsWith(year) : year === "Coming soon");
          if (!group.length) return null;
          return (
            <section key={year} className="mb-12 last:mb-0">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-3xl font-light text-white/90 tracking-tight">{year}</h2>
                <a href="#calendar" className="min-[900px]:hidden flex gap-2 items-center min-h-11 text-xs text-white/60">
                  <CalendarDays size={14} /> Calendar
                </a>
              </div>
              <ol className="relative before:absolute before:inset-y-0 before:left-1 before:w-px before:bg-white/15">
                {group.map((entry, i) => {
                  const date = entry.date;
                  const first = date && date !== group[i - 1]?.date;
                  const month = date?.split("-")[1];
                  const current = date === period;
                  return (
                    <li
                      key={`${entry.category}-${entry.title}`}
                      id={first ? `work-${date}` : undefined}
                      data-period={first ? date : undefined}
                      className="relative pl-6 sm:pl-9 scroll-mt-[24vh]"
                    >
                      <span aria-hidden className={cn(
                        "absolute top-7 sm:top-10 left-0 size-[9px] rounded-full border transition-colors",
                        current ? "bg-ember border-ember shadow-[0_0_14px_#ff6b1a]" : "bg-black border-white/40"
                      )} />
                      <div className="border-t border-white/15 sm:flex sm:items-baseline">
                        {date && (
                          <time dateTime={date} className={cn(
                            "block pt-6 -mb-5 sm:pt-0 sm:mb-0 sm:w-24 min-[900px]:w-16 shrink-0 text-[11px] font-medium uppercase tracking-[0.18em]",
                            current ? "text-ember" : "text-white/60"
                          )}>
                            {month ? months[Number(month) - 1].slice(0, 3) : year}
                            {month && <span className="min-[900px]:sr-only"> {year}</span>}
                          </time>
                        )}
                        <div className="flex flex-1 gap-4 items-center min-w-0">
                          <Project entry={entry} />
                          {entry.gallery && entry.href && (
                            <WebsiteGallery title={entry.title} folder={entry.gallery} href={entry.href} />
                          )}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
    </section>
  );
}
