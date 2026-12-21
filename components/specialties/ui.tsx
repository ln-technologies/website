"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

// Small form controls shared by the four specialty demos. Pill buttons inside a
// fieldset so every group has a real label for screen readers.

type Option<T extends string> = { value: T; label: string; swatch?: string };

const legendClass = "mb-2.5 text-[13px] text-white/50";
const pillBase =
  "inline-flex min-h-11 md:min-h-9 items-center gap-2 rounded-full border px-3.5 text-[13px] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember";
const pillOn = "border-ember bg-ember/10 text-white";
const pillOff = "border-white/10 text-white/65 hover:border-white/25 hover:text-white";

function Swatch({ color }: { color: string }) {
  return (
    <span
      aria-hidden
      className="size-3.5 shrink-0 rounded-full ring-1 ring-white/20"
      style={{ background: color }}
    />
  );
}

export function ChoiceGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly Option<T>[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <fieldset>
      <legend className={legendClass}>{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = o.value === value;
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(o.value)}
              className={cn(pillBase, on ? pillOn : pillOff)}
            >
              {o.swatch && <Swatch color={o.swatch} />}
              {o.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function ToggleGroup<T extends string>({
  label,
  options,
  values,
  onToggle,
}: {
  label: string;
  options: readonly Option<T>[];
  values: readonly T[];
  onToggle: (v: T) => void;
}) {
  return (
    <fieldset>
      <legend className={legendClass}>{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = values.includes(o.value);
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={on}
              onClick={() => onToggle(o.value)}
              className={cn(pillBase, on ? pillOn : pillOff)}
            >
              <span
                aria-hidden
                className={cn(
                  "grid size-4 place-items-center rounded-[5px] border transition-colors",
                  on ? "border-ember bg-ember text-black" : "border-white/25",
                )}
              >
                {on && <Check size={11} strokeWidth={3} />}
              </span>
              {o.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function TextField({
  label,
  value,
  onChange,
  maxLength,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  maxLength: number;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className={cn("block", legendClass)}>{label}</span>
      <input
        type="text"
        value={value}
        maxLength={maxLength}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 w-full rounded-lg border border-white/10 bg-white/[0.03] px-3.5 text-base text-white placeholder:text-white/30 outline-none transition-colors focus:border-ember"
      />
    </label>
  );
}
