"use client";

import { Bot, Globe, Smartphone, SquareTerminal } from "lucide-react";
import { SpecialtyBelt, type BeltItem } from "@/components/ui/specialty-belt";
import { SPECIALTIES } from "@/components/specialties/data";

// Same four specialties, same order, as /about.
const DETAILS = {
  web: {
    icon: Globe,
    accent: "#ff6b1a",
    description: "Sites and web apps that load fast and feel alive, on every phone and laptop.",
  },
  agentic: {
    icon: Bot,
    accent: "#ff8a3d",
    description: "AI agents that answer phones, book jobs and handle the busywork, so your team doesn't have to.",
  },
  apps: {
    icon: Smartphone,
    accent: "#ffb27a",
    description: "Phone apps for iPhone and Android, built around how your customers actually use them.",
  },
  custom: {
    icon: SquareTerminal,
    accent: "#e0521f",
    description: "Scripts, privacy tools and bots: whatever the job needs, made to fit the way you already work.",
  },
} as const;

const ITEMS: BeltItem[] = SPECIALTIES.map((s) => ({ id: s.id, name: s.name, ...DETAILS[s.id] }));

export default function HomeSpecialties() {
  return (
    <section className="relative bg-ink py-24 sm:py-32 border-t border-white/5 overflow-hidden">
      {/* ember horizon line */}
      <div
        className="absolute inset-x-0 top-0 h-px"
        style={{
          background:
            "linear-gradient(to right, transparent, rgba(255,107,26,0.4), transparent)",
        }}
      />
      <SpecialtyBelt
        items={ITEMS}
        autoplay
        caption="Drag the belt to spin it. Click a plate to read more."
        header={
          <div>
            <p className="page-kicker mb-5">▸ Specialties</p>
            <h2 className="text-white text-3xl sm:text-5xl font-light leading-[1.1] tracking-tight max-w-xl">
              What we build,
              <br />
              <span className="italic text-white/60">on rotation.</span>
            </h2>
          </div>
        }
      />
    </section>
  );
}
