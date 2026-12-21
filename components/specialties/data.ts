// The four services shown as live demos on /services, in the owner's order.
// Dependency-free so Node's test runner can import it directly.

export type SpecialtyId = "web" | "agentic" | "apps" | "custom";

export type Specialty = {
  id: SpecialtyId;
  name: string;
  sentence: string;
};

export const SPECIALTIES: readonly Specialty[] = [
  {
    id: "web",
    name: "Web development",
    sentence:
      "Sites that load fast and feel alive. Build a tiny one below and every choice updates live.",
  },
  {
    id: "agentic",
    name: "Agentic workflows",
    sentence:
      "AI agents that answer phones, book jobs and handle the busywork. Name your agent, then listen to a test call.",
  },
  {
    id: "apps",
    name: "Application development",
    sentence:
      "Full-stack apps: the app on your phone and the backend behind it. Place an order and watch every request, payment and database write happen.",
  },
  {
    id: "custom",
    name: "Custom software",
    sentence:
      "Automations, scripts, bots: whatever the job needs. These ones run right here in your browser.",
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

/** Step through the services in a loop: after the last comes the first, and back. */
export function stepIndex(i: number, step: number): number {
  const n = SPECIALTIES.length;
  return (((i + step) % n) + n) % n;
}
