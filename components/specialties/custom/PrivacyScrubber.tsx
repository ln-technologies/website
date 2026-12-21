"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Copy, Check, ShieldCheck } from "lucide-react";
import { ToggleGroup } from "../ui";
import { SAMPLE_TEXT, SCRUB_KINDS, describeCounts, scrub, type ScrubKind } from "./scrub";

export default function PrivacyScrubber() {
  const [text, setText] = useState(SAMPLE_TEXT);
  const [kinds, setKinds] = useState<ScrubKind[]>(SCRUB_KINDS.map((k) => k.value));
  const [copied, setCopied] = useState(false);
  const copiedTimer = useRef<number | undefined>(undefined);
  const result = useMemo(() => scrub(text, kinds), [text, kinds]);

  useEffect(() => () => window.clearTimeout(copiedTimer.current), []);

  const toggle = (k: ScrubKind) =>
    setKinds((ks) => (ks.includes(k) ? ks.filter((x) => x !== k) : SCRUB_KINDS.map((x) => x.value).filter((x) => x === k || ks.includes(x))));

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(result.cleaned);
      setCopied(true);
      window.clearTimeout(copiedTimer.current);
      copiedTimer.current = window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard blocked (permissions or insecure context): leave the label as is.
    }
  };

  return (
    <div className="@container space-y-5 p-4 sm:p-5">
      <ToggleGroup label="Hide" options={SCRUB_KINDS} values={kinds} onToggle={toggle} />

      <div className="grid gap-4 @2xl:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-[13px] text-white/50">Your text</span>
          <textarea
            value={text}
            maxLength={5000}
            onChange={(e) => setText(e.target.value.slice(0, 5000))}
            spellCheck={false}
            className="h-[300px] w-full resize-y rounded-xl border border-white/10 bg-black/40 p-4 text-base leading-relaxed text-white/85 outline-none transition-colors focus:border-ember sm:text-sm"
          />
        </label>
        <div>
          <p className="mb-2 text-[13px] text-white/50" id="scrub-output-label">
            Safe to share
          </p>
          <pre
            aria-labelledby="scrub-output-label"
            className="h-[300px] overflow-y-auto rounded-xl border border-white/10 bg-black/40 p-4 font-sans text-sm leading-relaxed break-words whitespace-pre-wrap text-white/85"
          >
            {result.segments.map((s, i) =>
              s.kind ? (
                <mark key={i} className="rounded-[4px] bg-ember/20 px-1 text-ember">
                  {s.kind} hidden
                </mark>
              ) : (
                <span key={i}>{s.text}</span>
              ),
            )}
          </pre>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-white/70" role="status">
          {describeCounts(result.counts)}
        </p>
        <button
          type="button"
          onClick={copy}
          className="inline-flex min-h-11 md:min-h-9 items-center gap-2 rounded-full border border-white/20 px-4 text-[13px] text-white transition-colors hover:border-ember hover:text-ember focus-visible:outline-2 focus-visible:outline-ember"
        >
          {copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
          {copied ? "Copied" : "Copy cleaned text"}
        </button>
      </div>
      <p className="flex items-center gap-2 text-[12px] text-white/40">
        <ShieldCheck size={13} aria-hidden className="text-ember/70" />
        Runs in your browser. Nothing is sent anywhere.
      </p>
    </div>
  );
}
