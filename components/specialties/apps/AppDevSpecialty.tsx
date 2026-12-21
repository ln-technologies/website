"use client";

import { useState } from "react";
import { Bell, CreditCard, LayoutDashboard, Smartphone } from "lucide-react";
import SpecialtyShell from "../SpecialtyShell";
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

const SHIPS_WITH = [
  { Icon: Smartphone, text: "iPhone and Android from one build" },
  { Icon: CreditCard, text: "Sign-in and payments" },
  { Icon: Bell, text: "Push notifications" },
  { Icon: LayoutDashboard, text: "A dashboard for you to manage orders and bookings" },
];

export default function AppDevSpecialty({ onNext }: { onNext: (e: React.MouseEvent<HTMLElement>) => void }) {
  const [business, setBusiness] = useState<AppBusinessId>("bakery");
  // null until the visitor types, so the name follows the chosen business by default.
  const [customName, setCustomName] = useState<string | null>(null);
  const [accent, setAccent] = useState<Accent>("#ff6b1a");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const appName = customName ?? APP_BUSINESSES[business].defaultName;

  const preview = (
    <div className="relative grid place-items-center overflow-hidden rounded-2xl border border-line bg-ink-elev px-3 py-10">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 transition-[background] duration-700"
        style={{ background: `radial-gradient(40% 45% at 50% 55%, ${accent}26, transparent 70%)` }}
      />
      <div className="relative">
        <PhoneApp key={business} business={business} appName={appName} accent={accent} dark={theme === "dark"} />
      </div>
      <p className="relative mt-5 text-[13px] text-white/45">Tap around. It works.</p>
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

  const below = (
    <div>
      <h2 className="text-2xl font-light tracking-tight text-white sm:text-3xl">What ships with your app</h2>
      <ul className="mt-10 grid gap-x-12 sm:grid-cols-2">
        {SHIPS_WITH.map(({ Icon, text }) => (
          <li key={text} className="flex items-center gap-4 border-b border-line py-4 text-[15px] text-white">
            <Icon size={18} aria-hidden className="shrink-0 text-ember/80" />
            {text}
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <SpecialtyShell specialty={SPECIALTIES[2]} onNext={onNext} controls={controls} preview={preview} below={below} />
  );
}
