// The pretend phone call for the "Build a voice agent" demo: which business,
// which jobs the agent may do, and the call those choices produce.
// Dependency-free so Node's test runner can import it directly.

export type BusinessId = "dental" | "restaurant" | "auto" | "salon";
export type JobId = "book" | "answer" | "message" | "text";
export type VoiceId = "warm" | "clear" | "upbeat";

export type Business = {
  label: string;
  /** Name the agent answers the phone with. */
  place: string;
  request: string;
  question: string;
  answer: string;
  answerAction: string;
  slot: string;
  bookingWord: string;
};

export const BUSINESSES: Record<BusinessId, Business> = {
  dental: {
    label: "Dental clinic",
    place: "Bright Smile Dental",
    request: "Hi, I chipped a tooth. Can I get in this week?",
    question: "Do you take Delta Dental?",
    answer: "We do. You'd just pay your usual copay.",
    answerAction: "Checked insurance list",
    slot: "Thu 3:00 PM",
    bookingWord: "appointment",
  },
  restaurant: {
    label: "Restaurant",
    place: "Olive & Ember",
    request: "Hi, can I get a table for four on Friday?",
    question: "Do you have vegan options?",
    answer: "Yes, about a third of the menu, marked with a leaf.",
    answerAction: "Checked the menu",
    slot: "Fri 7:30 PM",
    bookingWord: "reservation",
  },
  auto: {
    label: "Auto shop",
    place: "Ridgeway Auto",
    request: "My brakes are squeaking. Can someone take a look?",
    question: "How long does a brake check take?",
    answer: "About forty minutes, and it's free with any repair.",
    answerAction: "Looked up service times",
    slot: "Tue 9:00 AM",
    bookingWord: "drop-off",
  },
  salon: {
    label: "Hair salon",
    place: "Studio Nine",
    request: "Hi, I'd like a cut and colour next week.",
    question: "How much is a cut and colour?",
    answer: "It starts at 120 dollars, depending on length.",
    answerAction: "Checked the price list",
    slot: "Wed 11:00 AM",
    bookingWord: "appointment",
  },
};

export const JOB_IDS: readonly JobId[] = ["book", "answer", "message", "text"];

export function jobLabel(job: JobId, business: BusinessId): string {
  switch (job) {
    case "book":
      return business === "restaurant" ? "Take reservations" : "Book appointments";
    case "answer":
      return "Answer questions";
    case "message":
      return "Take messages";
    case "text":
      return "Text confirmations";
  }
}

export const VOICES: Record<VoiceId, { label: string; rate: number; pitch: number }> = {
  warm: { label: "Warm", rate: 0.95, pitch: 0.9 },
  clear: { label: "Clear", rate: 1, pitch: 1 },
  upbeat: { label: "Upbeat", rate: 1.08, pitch: 1.15 },
};

export type CallLine = { who: "caller" | "agent"; text: string; action?: string };

export type CallScript = {
  lines: CallLine[];
  summary: { bookings: number; messages: number; texts: number };
};

export function buildCallScript(business: BusinessId, jobs: readonly JobId[], agentName: string): CallScript {
  const b = BUSINESSES[business];
  const name = agentName.trim() || "Ava";
  const on = (j: JobId) => jobs.includes(j);
  const summary = { bookings: 0, messages: 0, texts: 0 };

  const lines: CallLine[] = [
    { who: "agent", text: `Thanks for calling ${b.place}, this is ${name}. How can I help?` },
    { who: "caller", text: b.request },
  ];

  if (on("answer")) {
    lines.push({ who: "caller", text: b.question });
    lines.push({ who: "agent", text: b.answer, action: b.answerAction });
  }

  if (on("book")) {
    lines.push({ who: "agent", text: `I can get you in ${b.slot}. Does that work?`, action: "Checked open times" });
    lines.push({ who: "caller", text: "Perfect, let's do that." });
    lines.push({ who: "agent", text: `Done. Your ${b.bookingWord} is booked for ${b.slot}.`, action: `Booked ${b.slot}` });
    summary.bookings = 1;
    if (on("text")) {
      lines.push({ who: "agent", text: "I've texted you a confirmation too.", action: "Texted confirmation" });
      summary.texts = 1;
    }
  } else if (on("message")) {
    lines.push({
      who: "agent",
      text: "Let me take your details, and someone from the team will call you back within the hour.",
      action: "Left message for staff",
    });
    lines.push({ who: "caller", text: "Sure, it's Sam. Same number I'm calling from." });
    summary.messages = 1;
  } else {
    lines.push({ who: "agent", text: "You can pick a time on our website whenever suits you." });
    if (on("text")) {
      lines.push({ who: "agent", text: "I've texted you the link.", action: "Texted booking link" });
      summary.texts = 1;
    }
  }

  lines.push({ who: "caller", text: "Great, thanks!" });
  lines.push({ who: "agent", text: "You're welcome. Have a good day!" });

  return { lines, summary };
}
