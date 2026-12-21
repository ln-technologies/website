"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { Phone, PhoneOff, Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";
import SpecialtyShell from "../SpecialtyShell";
import { ChoiceGroup, TextField, ToggleGroup } from "../ui";
import { SPECIALTIES } from "../data";
import CallPanel from "./CallPanel";
import { AGENT_CATEGORIES } from "./agents";
import {
  BUSINESSES,
  JOB_IDS,
  VOICES,
  buildCallScript,
  jobLabel,
  type BusinessId,
  type JobId,
  type VoiceId,
} from "./script";

const BUSINESS_OPTIONS = (Object.keys(BUSINESSES) as BusinessId[]).map((id) => ({ value: id, label: BUSINESSES[id].label }));
const VOICE_OPTIONS = (Object.keys(VOICES) as VoiceId[]).map((id) => ({ value: id, label: VOICES[id].label }));

const noopSubscribe = () => () => {};

type Call = { id: number; status: "live" | "ended" };

/** iPhones only allow speech that starts from a tap; a silent line spoken in the tap unlocks it. */
function unlockSpeech() {
  if ("speechSynthesis" in window) window.speechSynthesis.speak(new SpeechSynthesisUtterance(""));
}

export default function AgenticSpecialty({ onNext }: { onNext: (e: React.MouseEvent<HTMLElement>) => void }) {
  const [business, setBusiness] = useState<BusinessId>("dental");
  const [agentName, setAgentName] = useState("Ava");
  const [voice, setVoice] = useState<VoiceId>("warm");
  const [jobs, setJobs] = useState<JobId[]>([...JOB_IDS]);
  const [sound, setSound] = useState(false);
  const [call, setCall] = useState<Call | null>(null);
  const canSpeak = useSyncExternalStore(noopSubscribe, () => "speechSynthesis" in window, () => false);

  const script = useMemo(() => buildCallScript(business, jobs, agentName), [business, jobs, agentName]);

  // Any change to the agent ends the call in progress: the script no longer matches.
  const endCall = () => setCall(null);
  const changing =
    <T,>(set: (v: T) => void) =>
    (v: T) => {
      set(v);
      endCall();
    };

  const toggleJob = (j: JobId) => {
    const on = jobs.includes(j);
    if (on && jobs.length === 1) return; // the agent needs at least one job
    setJobs(on ? jobs.filter((x) => x !== j) : JOB_IDS.filter((x) => x === j || jobs.includes(x)));
    endCall();
  };

  const live = call?.status === "live";

  const preview = (
    <div>
      <CallPanel
        key={call?.id ?? "idle"}
        script={script}
        agentName={agentName}
        place={BUSINESSES[business].place}
        voice={voice}
        sound={sound}
        running={call !== null}
        onEnd={() => setCall((c) => (c ? { ...c, status: "ended" } : c))}
      />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            if (live) return endCall();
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
        {canSpeak && (
          <button
            type="button"
            role="switch"
            aria-checked={sound}
            onClick={() => {
              if (!sound) unlockSpeech();
              setSound(!sound);
            }}
            className="inline-flex min-h-11 md:min-h-8 items-center gap-2 rounded-full px-3 text-[13px] text-white/55 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-ember"
          >
            {sound ? <Volume2 size={15} aria-hidden /> : <VolumeX size={15} aria-hidden />}
            {sound ? "Sound on" : "Sound off"}
          </button>
        )}
      </div>
    </div>
  );

  const controls = (
    <>
      <ChoiceGroup label="Business" options={BUSINESS_OPTIONS} value={business} onChange={changing(setBusiness)} />
      <TextField label="Agent name" value={agentName} onChange={changing(setAgentName)} maxLength={16} />
      <ChoiceGroup label="Voice" options={VOICE_OPTIONS} value={voice} onChange={changing(setVoice)} />
      <ToggleGroup
        label="What it can do"
        options={JOB_IDS.map((j) => ({ value: j, label: jobLabel(j, business) }))}
        values={jobs}
        onToggle={toggleJob}
      />
    </>
  );

  const below = (
    <div>
      <h2 className="text-2xl font-light tracking-tight text-white sm:text-3xl">More agents we build</h2>
      <p className="page-copy mt-3 max-w-xl">Phone calls are one job. These work inside the tools you already use.</p>
      <div className="mt-10 grid gap-10 lg:grid-cols-3">
        {AGENT_CATEGORIES.map((c) => (
          <section key={c.label}>
            <h3 className="mb-4 border-b border-line pb-3 text-[13px] text-white/50">{c.label}</h3>
            <ul className="space-y-6">
              {c.agents.map((a) => (
                <li key={a.name}>
                  <p className="text-[15px] text-white">{a.name}</p>
                  <p className="mt-1 text-sm leading-relaxed text-white/55">{a.description}</p>
                  <p className="mt-2 text-xs text-white/35">{a.tags.join(", ")}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );

  return (
    <SpecialtyShell specialty={SPECIALTIES[1]} onNext={onNext} controls={controls} preview={preview} below={below} />
  );
}
