"use client";

import { useState } from "react";
import { Bell, CreditCard, LayoutDashboard, Smartphone } from "lucide-react";
import SpecialtyShell from "../SpecialtyShell";
import { cn } from "@/lib/utils";
import { ChoiceGroup, TextField } from "../ui";
import { SPECIALTIES } from "../data";
import PhoneApp from "./PhoneApp";
import { APP_BUSINESSES, type AppBusinessId } from "./app-data";

const BUSINESS_OPTIONS = (Object.keys(APP_BUSINESSES) as AppBusinessId[]).map((id) => ({
  value: id,
  label: APP_BUSINESSES[id].label,
}));

const ACCENTS = [
  { value: "#ff6b1a", label: "Orange", swatch: "#ff6b1a" },
  { value: "#38bdf8", label: "Sky", swatch: "#38bdf8" },
  { value: "#a3e635", label: "Lime", swatch: "#a3e635" },
  { value: "#f472b6", label: "Pink", swatch: "#f472b6" },
] as const;
type Accent = (typeof ACCENTS)[number]["value"];

const THEMES = [
  { value: "dark", label: "Dark" },
  { value: "light", label: "Light" },
] as const;

// What every app comes with. Shown around the phone: two callouts on each side
// on wide screens, a 2×2 grid under the phone on narrow ones. `place` puts each
// one in the wide layout's grid (left/right column, top/bottom row) and `side`
// says which way it faces, so its leader line always runs toward the phone.
const SHIPS_WITH = [
  { Icon: Smartphone, text: "iPhone and Android from one build", side: "left", place: "@2xl:col-start-1 @2xl:row-start-1" },
  { Icon: CreditCard, text: "Sign-in and payments", side: "right", place: "@2xl:col-start-3 @2xl:row-start-1" },
  { Icon: Bell, text: "Push notifications", side: "left", place: "@2xl:col-start-1 @2xl:row-start-2" },
  { Icon: LayoutDashboard, text: "A dashboard for you to manage orders and bookings", side: "right", place: "@2xl:col-start-3 @2xl:row-start-2" },
] as const;

export default function AppDevSpecialty({ onNext }: { onNext: (e: React.MouseEvent<HTMLElement>) => void }) {
  const [business, setBusiness] = useState<AppBusinessId>("bakery");
  // null until the visitor types, so the name follows the chosen business by default.
  const [customName, setCustomName] = useState<string | null>(null);
  const [accent, setAccent] = useState<Accent>("#ff6b1a");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const appName = customName ?? APP_BUSINESSES[business].defaultName;

  const preview = (
    <div className="@container relative overflow-hidden rounded-2xl border border-line bg-ink-elev px-3 py-8 sm:px-6 @2xl:py-10">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 transition-[background] duration-700"
        style={{ background: `radial-gradient(40% 45% at 50% 55%, ${accent}26, transparent 70%)` }}
      />
      <div className="relative grid grid-cols-2 gap-3 @2xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] @2xl:grid-rows-2 @2xl:gap-x-6 @2xl:gap-y-0">
        <div className="col-span-2 mb-3 @2xl:col-span-1 @2xl:col-start-2 @2xl:row-span-2 @2xl:row-start-1 @2xl:mb-0">
          <PhoneApp key={business} business={business} appName={appName} accent={accent} dark={theme === "dark"} />
          <p className="mt-5 text-center text-[13px] text-white/45">Tap around. It works.</p>
        </div>

        {/* `contents` lets each item sit in the grid above; role keeps it a list. */}
        <ul role="list" aria-label="What ships with your app" className="contents">
          {SHIPS_WITH.map(({ Icon, text, side, place }) => (
            <li
              key={text}
              className={cn(
                "flex flex-col items-start gap-2.5 rounded-xl border border-line bg-white/[0.02] p-3.5",
                "@lg:flex-row @lg:items-center @lg:gap-3",
                "@2xl:self-center @2xl:rounded-none @2xl:border-0 @2xl:bg-transparent @2xl:p-0",
                side === "left" && "@2xl:flex-row-reverse @2xl:text-right",
                place,
              )}
            >
              {/* Leader line to the phone, wide layout only. The dot marks the phone end. */}
              <span
                aria-hidden
                className={cn(
                  "relative hidden h-px min-w-4 flex-1 bg-white/20 @2xl:block",
                  "before:absolute before:top-1/2 before:size-1.5 before:-translate-y-1/2 before:rounded-full before:bg-(--accent) before:transition-colors before:duration-500",
                  side === "left" ? "before:right-0" : "before:left-0",
                )}
                style={{ "--accent": accent } as React.CSSProperties}
              />
              <span
                aria-hidden
                className="grid size-9 shrink-0 place-items-center rounded-xl transition-colors duration-500"
                style={{ background: `${accent}1f`, color: accent }}
              >
                <Icon size={17} />
              </span>
              <span className="min-w-0 text-[13px] leading-snug text-white/80 @2xl:max-w-[16ch] @2xl:text-sm">{text}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );

  const controls = (
    <>
      <ChoiceGroup label="Business" options={BUSINESS_OPTIONS} value={business} onChange={setBusiness} />
      <TextField label="App name" value={appName} onChange={setCustomName} maxLength={14} />
      <ChoiceGroup label="Accent colour" options={ACCENTS} value={accent} onChange={setAccent} />
      <ChoiceGroup label="Theme" options={THEMES} value={theme} onChange={setTheme} />
    </>
  );

  return (
    <SpecialtyShell specialty={SPECIALTIES[2]} onNext={onNext} controls={controls} preview={preview} />
  );
}
