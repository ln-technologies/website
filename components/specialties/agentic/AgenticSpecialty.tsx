"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { Phone, PhoneOff, Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";
import SpecialtyShell from "../SpecialtyShell";
import { SPECIALTIES } from "../data";
import CallPanel from "./CallPanel";
import { BUSINESSES, JOB_IDS, buildCallScript } from "./script";

// The demo agent works the front desk of a dental clinic and does every job:
// answers a question, books the visit and texts a confirmation.
const BUSINESS = "dental";
const VOICE = "warm";

const noopSubscribe = () => () => {};

type Call = { id: number; status: "live" | "ended" };

/** iPhones only allow speech that starts from a tap; a silent line spoken in the tap unlocks it. */
function unlockSpeech() {
  if ("speechSynthesis" in window) window.speechSynthesis.speak(new SpeechSynthesisUtterance(""));
}

export default function AgenticSpecialty() {
  const [agentName, setAgentName] = useState("Ava");
  const [sound, setSound] = useState(false);
  const [call, setCall] = useState<Call | null>(null);
  const canSpeak = useSyncExternalStore(noopSubscribe, () => "speechSynthesis" in window, () => false);

  const script = useMemo(() => buildCallScript(BUSINESS, JOB_IDS, agentName), [agentName]);
  const live = call?.status === "live";

  const preview = (
    <div className="overflow-hidden rounded-2xl border border-line bg-ink-elev">
      <CallPanel
        key={call?.id ?? "idle"}
        script={script}
        agentName={agentName}
        place={BUSINESSES[BUSINESS].place}
        voice={VOICE}
        sound={sound}
        running={call !== null}
        onEnd={() => setCall((c) => (c ? { ...c, status: "ended" } : c))}
      />

      {/* The call tool's own controls: who answers, sound, and the call button. */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-white/5 px-5 py-4">
        <label className="flex min-w-0 items-center gap-3">
          <span className="shrink-0 text-[13px] text-white/50">Agent name</span>
          <input
            type="text"
            value={agentName}
            maxLength={16}
            placeholder="Ava"
            onChange={(e) => {
              setAgentName(e.target.value);
              // A new name means a new greeting: the call in progress no longer matches.
              if (call) setCall(null);
            }}
            className="h-10 w-36 rounded-lg border border-white/10 bg-white/[0.03] px-3 text-base text-white placeholder:text-white/30 outline-none transition-colors focus:border-ember md:h-9 md:text-sm"
          />
        </label>
        <div className="ml-auto flex items-center gap-2">
          {canSpeak && (
            <button
              type="button"
              role="switch"
              aria-checked={sound}
              onClick={() => {
                if (!sound) unlockSpeech();
                setSound(!sound);
              }}
              className="inline-flex min-h-11 md:min-h-9 items-center gap-2 rounded-full px-3 text-[13px] text-white/55 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-ember"
            >
              {sound ? <Volume2 size={15} aria-hidden /> : <VolumeX size={15} aria-hidden />}
              {sound ? "Sound on" : "Sound off"}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (live) return setCall(null);
              if (sound) unlockSpeech();
              setCall((c) => ({ id: (c?.id ?? 0) + 1, status: "live" }));
            }}
            className={cn(
              "inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember",
              live ? "border border-white/20 text-white hover:border-white/40" : "bg-ember text-black hover:bg-ember-soft",
            )}
          >
            {live ? <PhoneOff size={15} aria-hidden /> : <Phone size={15} aria-hidden />}
            {live ? "End call" : "Start test call"}
          </button>
        </div>
      </div>
    </div>
  );

  return <SpecialtyShell specialty={SPECIALTIES[1]} preview={preview} />;
}
