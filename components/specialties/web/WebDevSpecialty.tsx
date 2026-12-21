"use client";

import { useState } from "react";
import { Monitor, RotateCcw, Smartphone } from "lucide-react";
import { cn } from "@/lib/utils";
import SpecialtyShell from "../SpecialtyShell";
import { ChoiceGroup, TextField } from "../ui";
import { SPECIALTIES } from "../data";
import SitePreview from "./SitePreview";
import { ADDONS } from "./addons";
import { EFFECTS, PALETTES, SHAPES, type EffectId, type PaletteId, type ShapeId } from "./site";

const LOOKS = (Object.keys(PALETTES) as PaletteId[]).map((id) => ({
  value: id,
  label: PALETTES[id].label,
  swatch: PALETTES[id].accent,
}));

type Device = "desktop" | "phone";

export default function WebDevSpecialty({ onNext }: { onNext: (e: React.MouseEvent<HTMLElement>) => void }) {
  const [name, setName] = useState("Juniper Coffee");
  const [tagline, setTagline] = useState("Small-batch coffee, roasted every morning.");
  const [palette, setPalette] = useState<PaletteId>("night");
  const [effect, setEffect] = useState<EffectId>("rise");
  const [shape, setShape] = useState<ShapeId>("orb");
  const [device, setDevice] = useState<Device>("desktop");
  const [replayKey, setReplayKey] = useState(0);

  const preview = (
    <div>
      <SitePreview
        name={name}
        tagline={tagline}
        palette={palette}
        effect={effect}
        shape={shape}
        device={device}
        replayKey={replayKey}
      />
      <div className="mt-3 flex items-center justify-between">
        <div className="flex rounded-full border border-line p-0.5" role="group" aria-label="Preview width">
          {(
            [
              ["desktop", "Desktop", Monitor],
              ["phone", "Phone", Smartphone],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              aria-pressed={device === id}
              onClick={() => setDevice(id)}
              className={cn(
                "inline-flex min-h-11 md:min-h-8 items-center gap-1.5 rounded-full px-3 text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-ember",
                device === id ? "bg-white/10 text-white" : "text-white/55 hover:text-white",
              )}
            >
              <Icon size={14} aria-hidden />
              {label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setReplayKey((k) => k + 1)}
          className="inline-flex min-h-11 md:min-h-8 items-center gap-1.5 rounded-full px-3 text-[13px] text-white/55 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-ember"
        >
          <RotateCcw size={14} aria-hidden />
          Replay
        </button>
      </div>
    </div>
  );

  const controls = (
    <>
      <TextField label="Business name" value={name} onChange={setName} maxLength={24} />
      <TextField label="Tagline" value={tagline} onChange={setTagline} maxLength={60} />
      <ChoiceGroup label="Look" options={LOOKS} value={palette} onChange={setPalette} />
      <ChoiceGroup label="Entrance effect" options={EFFECTS} value={effect} onChange={setEffect} />
      <ChoiceGroup label="3D object" options={SHAPES} value={shape} onChange={setShape} />
    </>
  );

  const below = (
    <div>
      <h2 className="text-2xl font-light tracking-tight text-white sm:text-3xl">Already have a site?</h2>
      <p className="page-copy mt-3 max-w-xl">Upgrades for sites already live, no rebuild needed.</p>
      <ul className="mt-10 grid gap-x-12 lg:grid-cols-2">
        {ADDONS.map((a) => {
          const Icon = a.icon;
          return (
            <li key={a.name} className="flex items-center gap-4 border-b border-line py-4">
              <Icon size={18} aria-hidden className="shrink-0 text-ember/80" />
              <div className="min-w-0 flex-1">
                <p className="text-[15px] text-white">{a.name}</p>
                <p className="text-sm text-white/50">{a.tagline}</p>
              </div>
              <p className="shrink-0 text-right text-[15px] text-white tabular-nums">
                {a.price}
                <span className="block text-xs text-white/40">{a.period}</span>
              </p>
            </li>
          );
        })}
      </ul>
      <p className="page-copy mt-8 max-w-2xl">
        <span className="text-white">Pair 3, save 20%.</span> Add any three of the above to a project and the bundle
        discount lands automatically. Ask about quarterly retainers for ongoing teams.
      </p>
    </div>
  );

  return (
    <SpecialtyShell specialty={SPECIALTIES[0]} onNext={onNext} controls={controls} preview={preview} below={below} />
  );
}
