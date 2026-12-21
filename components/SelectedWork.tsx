"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ChartNoAxesColumn, PanelsTopLeft, Terminal, Play, RotateCcw } from "lucide-react";
import { getCategory } from "@/app/services/categories";
import { cn } from "@/lib/utils";
import { SortPreview, TabPreview, RallyPreview } from "./WorkPreviews";

const projects = [
  {
    title: "Algorithm Visualizer",
    category: "applications",
    description: "See how a sorting algorithm arranges the bars from shortest to tallest.",
    action: "Run sort",
    reset: "Reset",
    Icon: ChartNoAxesColumn,
    Preview: SortPreview,
  },
  {
    title: "Tab Saver",
    category: "chrome-extensions",
    description: "Save open tabs as a session and bring them all back with one click.",
    action: "Save tabs",
    reset: "Restore tabs",
    Icon: PanelsTopLeft,
    Preview: TabPreview,
  },
  {
    title: "Terminal ping-pong",
    category: "projects",
    description: "Play table tennis in a terminal window. Start a rally here for a preview.",
    action: "Start rally",
    reset: "Stop rally",
    Icon: Terminal,
    Preview: RallyPreview,
  },
];

export default function SelectedWork() {
  const [index, setIndex] = useState(0);
  const [running, setRunning] = useState(false);
  const reducedMotion = useReducedMotion();
  const { title, category, description, action, reset, Preview } = projects[index];
  const project = getCategory(category)?.items.find((item) => item.title === title);
  const ActionIcon = running ? RotateCcw : Play;

  return (
    <section id="work" aria-labelledby="work-title" className="relative bg-ink border-t border-white/5 py-20 sm:py-28">
      <div className="max-w-7xl mx-auto px-6 sm:px-10">
        <div className="flex items-center justify-between gap-3">
          <h2 id="work-title" className="text-3xl sm:text-5xl font-light tracking-tight">
            Selected <span className="italic text-white/60">work.</span>
          </h2>
          <Link href="/services" className="inline-flex items-center gap-1.5 min-h-11 text-xs sm:text-sm text-white/70 hover:text-ember transition-colors">
            All work <ArrowUpRight size={16} />
          </Link>
        </div>

        <div className="grid md:grid-cols-[2fr_3fr] items-center mt-6 mb-8 md:my-10">
          <div className="relative z-10 md:pr-4">
            <div aria-live="polite" aria-atomic="true">
              <p className="text-ember text-[11px] font-medium tracking-[0.26em] uppercase mb-3">
                {project?.subtitle}
              </p>
              <h3 className="font-light text-3xl sm:text-4xl lg:text-5xl tracking-tight">{title}</h3>
              <p className="mt-4 max-w-sm min-h-[2lh] max-[370px]:min-h-[3lh] md:max-lg:min-h-[3lh] text-white/60 font-light text-sm sm:text-base leading-relaxed">
                {description}
              </p>
            </div>
            <div className="mt-7 flex items-center gap-5 sm:gap-7">
              <button
                type="button"
                onClick={() => setRunning(!running)}
                className="inline-flex items-center gap-2 px-5 min-h-11 rounded-full bg-white text-black text-sm font-medium cursor-pointer hover:bg-ember hover:text-white transition-colors active:scale-95"
              >
                <ActionIcon size={14} aria-hidden /> {running ? reset : action}
              </button>
              <a
                href={project?.href ?? "/services"}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 min-h-11 text-white/75 hover:text-white text-sm transition-colors"
              >
                Open project <ArrowUpRight size={15} />
              </a>
            </div>
          </div>
          <motion.div
            key={title}
            aria-hidden="true"
            initial={reducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="relative -mx-3 md:mx-0 aspect-[1.8] mb-5 md:mb-0 max-md:order-first"
          >
            <Preview running={running} />
          </motion.div>
        </div>

        <div role="group" aria-label="Featured projects" className="grid grid-cols-3 gap-2 sm:gap-6">
          {projects.map(({ title, Icon }, i) => (
            <button
              key={title}
              type="button"
              aria-pressed={i === index}
              onClick={() => {
                if (i === index) return;
                setIndex(i);
                setRunning(false);
              }}
              className={cn(
                "flex flex-col sm:flex-row items-center sm:justify-start gap-2 sm:gap-3 border-t pt-4 pb-2 cursor-pointer text-xs sm:text-base transition-colors",
                index === i ? "border-ember text-white" : "border-white/20 text-white/55 hover:text-white hover:border-white/60"
              )}
            >
              <Icon size={18} aria-hidden className={index === i ? "text-ember" : ""} />
              {title}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
