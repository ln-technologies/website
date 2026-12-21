// The privacy scrubber behind the Custom software demo: finds emails, phone
// numbers, card numbers and street addresses in text and hides them. Runs
// entirely in the browser. Dependency-free so Node's test runner can import it.

export type ScrubKind = "email" | "phone" | "card" | "address";

export const SCRUB_KINDS: readonly { value: ScrubKind; label: string }[] = [
  { value: "email", label: "Emails" },
  { value: "phone", label: "Phone numbers" },
  { value: "card", label: "Card numbers" },
  { value: "address", label: "Addresses" },
];

export type Segment = { text: string; kind?: ScrubKind };

export type ScrubResult = {
  segments: Segment[];
  counts: Record<ScrubKind, number>;
  cleaned: string;
};

export const SAMPLE_TEXT = `Hi team,

Dana Whitfield here. My order #4471 never arrived. Please ship it to 1420 Maple Grove Ave, Leesburg, VA instead.

You can reach me at dana.whitfield@example.com or (703) 555-0142.

I paid with my card 4242 4242 4242 4242, so please refund it if it's lost.

Thanks,
Dana`;

// Checked in this order; a later kind never claims text an earlier one already
// hid (so a card number is never also counted as a phone number).
const ORDER: readonly ScrubKind[] = ["email", "card", "phone", "address"];

const PATTERNS: Record<ScrubKind, RegExp> = {
  email: /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g,
  // A whole run of digit groups; findCards() picks the card out of it.
  card: /(?<!\d)\d+(?:[ -]\d+)*(?!\d)/g,
  phone: /(?<![\w+])(?:\+?1[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]?\d{3}[\s.-]?\d{4}(?!\d)/g,
  address:
    /\b\d{1,5}\s+(?:[A-Z][a-z]+\s+){1,3}(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Lane|Drive|Dr|Court|Ct|Way|Place|Pl)\b\.?/g,
};

/** Card numbers have a check digit; this rejects most random 16-digit strings. */
function passesLuhn(digits: string): boolean {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0;
}

type Hit = { start: number; end: number; kind: ScrubKind };

/**
 * A run like "4242 4242 4242 4242 05" holds a card plus other numbers. Try every
 * stretch of whole groups with 13–19 digits that passes the check digit, prefer
 * ones closest to 16 digits (most cards), and keep those that don't overlap.
 */
function findCards(run: string, offset: number): { start: number; end: number }[] {
  const groups = [...run.matchAll(/\d+/g)].map((g) => ({ start: g.index ?? 0, digits: g[0] }));
  const found: { start: number; end: number; len: number }[] = [];
  for (let i = 0; i < groups.length; i++) {
    let digits = "";
    for (let j = i; j < groups.length; j++) {
      digits += groups[j].digits;
      if (digits.length > 19) break;
      if (digits.length >= 13 && passesLuhn(digits)) {
        found.push({ start: offset + groups[i].start, end: offset + groups[j].start + groups[j].digits.length, len: digits.length });
      }
    }
  }
  found.sort((a, b) => Math.abs(a.len - 16) - Math.abs(b.len - 16) || a.start - b.start);
  const kept: { start: number; end: number }[] = [];
  for (const c of found) if (!kept.some((k) => c.start < k.end && c.end > k.start)) kept.push(c);
  return kept;
}

export function scrub(text: string, kinds: readonly ScrubKind[]): ScrubResult {
  const counts: Record<ScrubKind, number> = { email: 0, phone: 0, card: 0, address: 0 };
  const hits: Hit[] = [];
  const overlaps = (s: number, e: number) => hits.some((h) => s < h.end && e > h.start);

  for (const kind of ORDER) {
    if (!kinds.includes(kind)) continue;
    for (const m of text.matchAll(PATTERNS[kind])) {
      const start = m.index ?? 0;
      const spans = kind === "card" ? findCards(m[0], start) : [{ start, end: start + m[0].length }];
      for (const sp of spans) {
        if (overlaps(sp.start, sp.end)) continue;
        hits.push({ start: sp.start, end: sp.end, kind });
        counts[kind]++;
      }
    }
  }

  hits.sort((a, b) => a.start - b.start);
  const segments: Segment[] = [];
  let at = 0;
  for (const h of hits) {
    if (h.start > at) segments.push({ text: text.slice(at, h.start) });
    segments.push({ text: text.slice(h.start, h.end), kind: h.kind });
    at = h.end;
  }
  if (at < text.length) segments.push({ text: text.slice(at) });

  const cleaned = segments.map((s) => (s.kind ? `[${s.kind} hidden]` : s.text)).join("");
  return { segments, counts, cleaned };
}

const NOUNS: Record<ScrubKind, [string, string]> = {
  email: ["email", "emails"],
  phone: ["phone number", "phone numbers"],
  card: ["card number", "card numbers"],
  address: ["address", "addresses"],
};

/** "Hid 2 emails, 1 phone number and 1 address" */
export function describeCounts(counts: Record<ScrubKind, number>): string {
  const parts = SCRUB_KINDS.filter((k) => counts[k.value] > 0).map(({ value }) => {
    const n = counts[value];
    return `${n} ${NOUNS[value][n === 1 ? 0 : 1]}`;
  });
  if (parts.length === 0) return "Nothing to hide yet";
  const last = parts.pop();
  return `Hid ${parts.length ? `${parts.join(", ")} and ${last}` : last}`;
}
