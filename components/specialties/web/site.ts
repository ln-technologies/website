// Options and helpers for the "Build a mini site" demo.
// Dependency-free so Node's test runner can import it directly.

export type PaletteId = "night" | "paper" | "ocean" | "forest";

export type Palette = { label: string; bg: string; ink: string; muted: string; accent: string };

// The preview stands in for a client's site, so it may use colours beyond LN's own.
export const PALETTES: Record<PaletteId, Palette> = {
  night: { label: "Night", bg: "#000000", ink: "#ffffff", muted: "rgba(255,255,255,.6)", accent: "#ff6b1a" },
  paper: { label: "Paper", bg: "#f3efe6", ink: "#1c1a17", muted: "#5d574d", accent: "#c2410c" },
  ocean: { label: "Ocean", bg: "#0a1f33", ink: "#e8f4ff", muted: "#8fb3d1", accent: "#38bdf8" },
  forest: { label: "Forest", bg: "#0f2a1d", ink: "#effbe9", muted: "#9cc3a8", accent: "#a3e635" },
};

export type EffectId = "rise" | "type" | "blur" | "split";

export const EFFECTS: readonly { value: EffectId; label: string }[] = [
  { value: "rise", label: "Rise" },
  { value: "type", label: "Type" },
  { value: "blur", label: "Blur" },
  { value: "split", label: "Split" },
];

export type ShapeId = "none" | "orb" | "knot" | "pyramid";

export const SHAPES: readonly { value: ShapeId; label: string }[] = [
  { value: "none", label: "None" },
  { value: "orb", label: "Orb" },
  { value: "knot", label: "Knot" },
  { value: "pyramid", label: "Pyramid" },
];

const MAX_SLUG = 30;

/** "Juniper Coffee" → "juniper-coffee.com"; nothing usable → "your-business.com". */
export function domainFromName(name: string): string {
  const slug = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "") // accents split off by NFKD
    .toLowerCase()
    .replace(/['’]/g, "") // "Tom's" → "toms", not "tom-s"
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, MAX_SLUG)
    .replace(/-+$/g, "");
  return `${slug || "your-business"}.com`;
}
