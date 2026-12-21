// The four specialties shown on /about, in the owner's order.
// Dependency-free so Node's test runner can import it directly.

export type SpecialtyId = "web" | "agentic" | "apps" | "custom";

export type Specialty = {
  id: SpecialtyId;
  name: string;
  /** Label used in the switcher on narrow screens. */
  short: string;
  sentence: string;
  cta: string;
};

export const SPECIALTIES: readonly Specialty[] = [
  {
    id: "web",
    name: "Web development",
    short: "Web",
    sentence:
      "Sites that load fast and feel alive. Build a tiny one below and every choice updates live.",
    cta: "Start a web project",
  },
  {
    id: "agentic",
    name: "Agentic workflows",
    short: "Agents",
    sentence:
      "AI agents that answer phones, book jobs and handle the busywork. Set one up for a business and listen to a test call.",
    cta: "Plan an agent with us",
  },
  {
    id: "apps",
    name: "Application development",
    short: "Apps",
    sentence:
      "Phone apps for iPhone and Android. Pick a business, then tap through the app we'd ship.",
    cta: "Start an app",
  },
  {
    id: "custom",
    name: "Custom software",
    short: "Custom",
    sentence:
      "Scripts, privacy tools, bots: whatever the job needs. These ones run right here in your browser.",
    cta: "Describe your tool",
  },
];

/** `?p=1..4` → index 0..3. Anything else (missing, malformed) → 0. */
export function parseSpecialtyParam(p: string | null): number {
  switch (p) {
    case "1":
      return 0;
    case "2":
      return 1;
    case "3":
      return 2;
    case "4":
      return 3;
    default:
      return 0;
  }
}

export function nextIndex(i: number): number {
  return (i + 1) % SPECIALTIES.length;
}

/**
 * What a tile wave does once the screen is covered. Nothing if the visitor has
 * left the page; follow the address if they pressed Back/Forward mid-wave;
 * otherwise show `target` and add it to history if the address doesn't say so yet.
 */
export function planSwap(s: {
  mounted: boolean;
  path: string;
  searchAtStart: string;
  searchNow: string;
  target: number;
}): { index: number; push: boolean } | null {
  if (!s.mounted || s.path !== "/about") return null;
  const inUrl = parseSpecialtyParam(new URLSearchParams(s.searchNow).get("p"));
  if (s.searchNow !== s.searchAtStart) return { index: inUrl, push: false };
  return { index: s.target, push: inUrl !== s.target };
}
