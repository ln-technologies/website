"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { VOICES, type CallScript, type VoiceId } from "./script";

// The pretend phone call. Mounted fresh for every call (the parent changes its
// key), so state starts clean; unmounting cancels timers and any speech.

const BARS = 24;

function clock(s: number) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function plural(n: number, one: string, many: string) {
  return `${n} ${n === 1 ? one : many}`;
}

function Waveform({ who }: { who: "caller" | "agent" | null }) {
  return (
    <div className="flex h-8 items-center gap-[3px]" aria-hidden>
      {Array.from({ length: BARS }, (_, i) => (
        <motion.span
          key={i}
          className={cn(
            "w-[3px] rounded-full",
            who === "agent" ? "bg-ember" : "bg-white/60",
          )}
          style={{ height: "100%", originY: 0.5 }}
          animate={
            who
              ? {
                  scaleY: [
                    0.2,
                    0.5 + ((i * 7) % 5) / 10,
                    0.25,
                    0.9 - ((i * 3) % 4) / 10,
                    0.2,
                  ],
                }
              : { scaleY: 0.12 }
          }
          transition={
            who
              ? {
                  duration: 0.9 + (i % 5) * 0.12,
                  repeat: Infinity,
                  ease: "easeInOut",
                }
              : { duration: 0.3 }
          }
        />
      ))}
    </div>
  );
}

export default function CallPanel({
  script,
  agentName,
  place,
  voice,
  sound,
  running,
  onEnd,
}: {
  script: CallScript;
  agentName: string;
  place: string;
  voice: VoiceId;
  sound: boolean;
  running: boolean;
  onEnd: () => void;
}) {
  const name = agentName.trim() || "Ava";
  const [shown, setShown] = useState(0);
  const [speaking, setSpeaking] = useState<"caller" | "agent" | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [done, setDone] = useState(false);
  const transcript = useRef<HTMLDivElement>(null);
  const onEndRef = useRef(onEnd);
  const soundRef = useRef(sound);

  useEffect(() => {
    onEndRef.current = onEnd;
  }, [onEnd]);

  // Sound can be flipped mid-call without restarting it: off cuts the current line short.
  useEffect(() => {
    soundRef.current = sound;
    if (!sound && "speechSynthesis" in window) window.speechSynthesis.cancel();
  }, [sound]);

  useEffect(() => {
    if (!running) return;
    let cancelled = false;
    const timers: number[] = [];
    const synth = "speechSynthesis" in window ? window.speechSynthesis : null;
    const wait = (ms: number) =>
      new Promise<void>((r) => timers.push(window.setTimeout(r, ms)));
    const started = performance.now();
    const tick = window.setInterval(
      () => setElapsed(Math.floor((performance.now() - started) / 1000)),
      250,
    );

    const say = (line: CallScript["lines"][number]) =>
      new Promise<void>((resolve) => {
        const dwell = Math.max(900, line.text.length * 45);
        if (!synth || !soundRef.current) {
          timers.push(window.setTimeout(resolve, dwell));
          return;
        }
        let finished = false;
        const finish = () => {
          if (!finished) {
            finished = true;
            resolve();
          }
        };
        const u = new SpeechSynthesisUtterance(line.text);
        u.rate = VOICES[voice].rate;
        u.pitch = line.who === "caller" ? 0.8 : VOICES[voice].pitch;
        const began = performance.now();
        u.onend = finish;
        u.onerror = (e) => {
          // Cut short on purpose (sound switched off, call ended): move on now.
          if (e.error === "interrupted" || e.error === "canceled") return finish();
          // Speech refused (e.g. an iPhone that hasn't unlocked it): keep the silent pace.
          timers.push(window.setTimeout(finish, Math.max(0, dwell - (performance.now() - began))));
        };
        // Some browsers never fire onend; real speech runs ~2× the silent dwell.
        timers.push(window.setTimeout(finish, dwell * 2.5));
        synth.speak(u);
      });

    void (async () => {
      await wait(700); // ringing
      for (let i = 0; i < script.lines.length; i++) {
        if (cancelled) return;
        setShown(i + 1);
        setSpeaking(script.lines[i].who);
        await say(script.lines[i]);
        if (cancelled) return;
        setSpeaking(null);
        await wait(280);
      }
      if (cancelled) return;
      window.clearInterval(tick);
      setDone(true);
      onEndRef.current();
    })();

    return () => {
      cancelled = true;
      timers.forEach((t) => window.clearTimeout(t));
      window.clearInterval(tick);
      synth?.cancel();
    };
  }, [running, script, voice]);

  // Keep the newest line in view.
  useEffect(() => {
    const el = transcript.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [shown]);

  const lines = script.lines.slice(0, shown);
  const actions = lines.filter((l) => l.action);
  // Only the call's state is announced; the ticking clock is visual, or screen
  // readers would read the time out every second.
  const status = !running
    ? "Ready for a test call"
    : done
      ? `Call ended, ${clock(elapsed)}`
      : shown === 0
        ? "Ringing…"
        : "On a call";
  const ticking = running && !done && shown > 0 ? `, ${clock(elapsed)}` : "";

  const outcomes = [
    script.summary.bookings &&
      plural(script.summary.bookings, "booking made", "bookings made"),
    script.summary.messages &&
      plural(
        script.summary.messages,
        "message for the team",
        "messages for the team",
      ),
    script.summary.texts &&
      plural(script.summary.texts, "text sent", "texts sent"),
  ].filter(Boolean) as string[];

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-ink-elev">
      <div className="flex items-center justify-between gap-4 border-b border-white/5 px-5 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="relative grid size-10 shrink-0 place-items-center rounded-full bg-ember/15 text-sm font-medium text-ember">
            {running && !done && (
              <span
                className="absolute inset-0 animate-ping rounded-full bg-ember/20"
                aria-hidden
              />
            )}
            {[...name][0]?.toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm text-white">
              {name} <span className="text-white/40">for {place}</span>
            </p>
            <p className="text-xs text-white/45 tabular-nums">
              <span role="status">{status}</span>
              <span aria-hidden>{ticking}</span>
            </p>
          </div>
        </div>
        <Waveform who={speaking} />
      </div>

      <div className="grid md:grid-cols-[minmax(0,1fr)_15rem]">
        <div
          ref={transcript}
          className="h-[340px] overflow-y-auto p-5 sm:h-[380px]"
        >
          {/* Hints sit outside the live list so typing a name doesn't re-announce them. */}
          {!running && (
            <p className="grid h-full place-items-center text-center text-sm text-white/45">
              Press Start test call to hear {name} pick up.
            </p>
          )}
          {running && shown === 0 && (
            <p className="grid h-full place-items-center text-sm text-white/45">
              Calling {place}…
            </p>
          )}
          <ol
            aria-live="polite"
            aria-label="Call transcript"
            className="space-y-3"
          >
            {lines.map((l, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className={cn(
                  "flex",
                  l.who === "agent" ? "justify-end" : "justify-start",
                )}
              >
                <p
                  className={cn(
                    "max-w-[85%] rounded-2xl px-4 py-2.5 text-[14px] leading-relaxed",
                    l.who === "agent"
                      ? "rounded-br-md border border-ember/25 bg-ember/15 text-white"
                      : "rounded-bl-md bg-white/[0.06] text-white/80",
                  )}
                >
                  <span className="sr-only">
                    {l.who === "agent" ? `${name}: ` : "Caller: "}
                  </span>
                  {l.text}
                </p>
              </motion.li>
            ))}
          </ol>
        </div>

        <aside className="border-t border-white/5 p-5 md:border-t-0 md:border-l">
          <p className="mb-3 text-[13px] text-white/50">What {name} did</p>
          {actions.length === 0 ? (
            <p className="text-sm text-white/30">Nothing yet.</p>
          ) : (
            <ul className="space-y-2.5">
              {actions.map((l) => (
                <motion.li
                  key={l.action}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-start gap-2 text-sm text-white/80"
                >
                  <Check
                    size={14}
                    className="mt-0.5 shrink-0 text-ember"
                    aria-hidden
                  />
                  {l.action}
                </motion.li>
              ))}
            </ul>
          )}
          {done && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 rounded-xl border border-ember/30 bg-ember/[0.07] p-4"
            >
              <p className="text-sm text-white">
                Handled in {clock(elapsed)} with no staff on the line.
              </p>
              {outcomes.length > 0 && (
                <ul className="mt-2 space-y-1 text-[13px] text-white/60">
                  {outcomes.map((o) => (
                    <li key={o}>{o}</li>
                  ))}
                </ul>
              )}
            </motion.div>
          )}
        </aside>
      </div>
    </div>
  );
}
