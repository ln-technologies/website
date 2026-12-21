"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/utils";
import SpecialtyShell from "../SpecialtyShell";
import { SPECIALTIES } from "../data";
import PrivacyScrubber from "./PrivacyScrubber";
import ScraperScript from "./ScraperScript";
import AutomationGraph from "./AutomationGraph";

const TOOLS = [
  {
    id: "scrub",
    label: "Privacy scrubber",
    desc: "Hides emails, phone numbers, card numbers and addresses before you share a document. Edit the text and watch it update.",
  },
  {
    id: "script",
    label: "Scripts",
    desc: "A scraper that turns a public feed into a clean spreadsheet. Watch it write itself.",
  },
  {
    id: "flow",
    label: "Automations",
    desc: "One button that cleans up your social accounts. Drag the steps around.",
  },
] as const;
type ToolId = (typeof TOOLS)[number]["id"];

const ALSO_BUILT = [
  "Ad blockers",
  "Discord bots",
  "Invoice generators",
  "Price trackers",
  "File renamers",
  "Social media cleanup",
  "Form fillers",
];

export default function CustomSoftwareSpecialty({ onNext }: { onNext: (e: React.MouseEvent<HTMLElement>) => void }) {
  const [tool, setTool] = useState<ToolId>("scrub");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Arrow keys move between tabs, as in any tab strip.
  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    const delta = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    const next = (i + delta + TOOLS.length) % TOOLS.length;
    setTool(TOOLS[next].id);
    tabRefs.current[next]?.focus();
  };

  const preview = (
    <div className="overflow-hidden rounded-2xl border border-line bg-ink-elev">
      <div className="flex items-center gap-4 border-b border-white/5 px-4">
        <div className="flex gap-1.5" aria-hidden>
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/15" />
        </div>
        <div role="tablist" aria-label="Tools" className="-mb-px flex overflow-x-auto">
          {TOOLS.map((t, i) => {
            const on = t.id === tool;
            return (
              <button
                key={t.id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`tool-tab-${t.id}`}
                aria-selected={on}
                aria-controls={`tool-panel-${t.id}`}
                tabIndex={on ? 0 : -1}
                onClick={() => setTool(t.id)}
                onKeyDown={(e) => onKeyDown(e, i)}
                className={cn(
                  "min-h-11 shrink-0 border-b-2 px-3.5 text-[13px] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ember",
                  on ? "border-ember text-white" : "border-transparent text-white/50 hover:text-white",
                )}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>
      <div role="tabpanel" id={`tool-panel-${tool}`} aria-labelledby={`tool-tab-${tool}`}>
        {tool === "scrub" && <PrivacyScrubber />}
        {tool === "script" && <ScraperScript />}
        {tool === "flow" && <AutomationGraph />}
      </div>
    </div>
  );

  const controls = (
    <ul className="space-y-4">
      {TOOLS.map((t) => (
        <li
          key={t.id}
          className={cn(
            "border-l-2 pl-4 transition-colors duration-300",
            t.id === tool ? "border-ember" : "border-white/10",
          )}
        >
          <p className={cn("text-[15px]", t.id === tool ? "text-white" : "text-white/60")}>{t.label}</p>
          <p className="mt-1 text-sm leading-relaxed text-white/45">{t.desc}</p>
        </li>
      ))}
    </ul>
  );

  const below = (
    <div>
      <h2 className="text-2xl font-light tracking-tight text-white sm:text-3xl">Other things we&apos;ve built</h2>
      <p className="page-copy mt-3 max-w-xl">If you&apos;d pay someone to do it by hand every week, it can probably run itself.</p>
      <ul className="mt-8 flex flex-wrap gap-2">
        {ALSO_BUILT.map((x) => (
          <li key={x} className="rounded-full border border-line px-4 py-2 text-sm text-white/70">
            {x}
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <SpecialtyShell specialty={SPECIALTIES[3]} onNext={onNext} controls={controls} preview={preview} below={below} />
  );
}
