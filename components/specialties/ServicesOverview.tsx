import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { AGENT_CATEGORIES } from "./agentic/agents";

// The written half of /services: what each service is, then how we work.
// Server-rendered; the live demos below it are a separate client component.

const ALSO_BUILT = [
  "Ad blockers",
  "Discord bots",
  "Invoice generators",
  "Price trackers",
  "File renamers",
  "Social media cleanup",
  "Form fillers",
];

const SERVICES: { name: string; body: string[]; extra?: ReactNode }[] = [
  {
    name: "Web development",
    body: [
      "Websites and web apps that load fast, look sharp on every screen and are easy for you to keep up to date. That covers a five-page site for a local business as much as a full platform with accounts, payments and an admin dashboard.",
      "We build with Next.js and React, and tune every page for speed and search, so the site keeps working for you after launch.",
    ],
  },
  {
    name: "Agentic workflows",
    body: [
      "AI agents that do real work, not just chat. Voice agents answer your phone around the clock: they answer common questions, book appointments, text confirmations and hand anything unusual to your team.",
      "Phone calls are one job. Workflow agents live inside the tools you already use, and these are some of the others we build.",
    ],
    extra: (
      <div className="mt-10 grid gap-10 md:grid-cols-3">
        {AGENT_CATEGORIES.map((c) => (
          <section key={c.label}>
            <h3 className="mb-4 border-b border-line pb-3 text-[13px] text-white/50">{c.label}</h3>
            <ul className="space-y-5">
              {c.agents.map((a) => (
                <li key={a.name}>
                  <p className="text-[15px] text-white">{a.name}</p>
                  <p className="mt-1 text-sm leading-relaxed text-white/55">{a.description}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    ),
  },
  {
    name: "Application development",
    body: [
      "Full-stack apps for iPhone, Android and the web. We build the whole thing: the app itself, the API it talks to, the database behind it, sign-in, payments and push notifications.",
      "You also get a dashboard to manage orders, bookings and customers, and an app that keeps working when the connection doesn't.",
    ],
  },
  {
    name: "Custom software",
    body: [
      "Automations, scrapers, bots and Chrome extensions built around the way you already work. If you'd pay someone to do it by hand every week, it can probably run itself.",
    ],
    extra: (
      <div className="mt-8">
        <h3 className="text-[13px] text-white/50">Other things we&apos;ve built</h3>
        <ul className="mt-4 flex flex-wrap gap-2">
          {ALSO_BUILT.map((x) => (
            <li key={x} className="rounded-full border border-line px-4 py-2 text-sm text-white/70">
              {x}
            </li>
          ))}
        </ul>
      </div>
    ),
  },
];

const STEPS = [
  {
    title: "Free 30-minute call",
    body: "Tell us what you need. We'll ask the right questions, suggest an approach and give you an honest estimate. No cost, no obligation.",
  },
  {
    title: "A free demo, when it fits",
    body: "Depending on the project, we build a working demo before you commit, so you can see the idea working instead of imagining it.",
  },
  {
    title: "Pay when you're satisfied",
    body: "You don't pay until you're happy with the result. We keep refining until it's right.",
  },
];

export default function ServicesOverview() {
  return (
    <div className="mx-auto max-w-7xl px-6 pt-32 pb-20 sm:px-10 sm:pt-40">
      <header className="max-w-3xl">
        <h1 className="page-title">Services</h1>
        <p className="mt-6 text-lg font-light leading-relaxed text-white/70 text-pretty sm:text-xl">
          We design and build software end to end: the screens people use, the
          servers and databases behind them, and the AI that takes busywork off
          your plate. Most clients come to us with a problem rather than a spec,
          and that&apos;s the best place to start.
        </p>
      </header>

      <div className="mt-20 border-t border-line">
        {SERVICES.map((s) => (
          <section
            key={s.name}
            aria-label={s.name}
            className="grid gap-5 border-b border-line py-14 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-12"
          >
            <h2 className="text-2xl font-light tracking-tight text-white sm:text-3xl">{s.name}</h2>
            <div className="min-w-0">
              <div className="max-w-[64ch] space-y-4">
                {s.body.map((p) => (
                  <p key={p} className="page-copy">
                    {p}
                  </p>
                ))}
              </div>
              {s.extra}
            </div>
          </section>
        ))}
      </div>

      <section aria-labelledby="how-we-work" className="pt-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 id="how-we-work" className="text-3xl font-light tracking-tight text-white sm:text-4xl">
            How we work
          </h2>
          <Link
            href="/contact"
            className="group inline-flex min-h-11 items-center gap-2 border-b border-white/20 text-sm text-white transition-colors hover:border-ember hover:text-ember"
          >
            Book your free call
            <ArrowUpRight size={15} aria-hidden className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>
        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {STEPS.map((step, i) => (
            <li key={step.title} className="border-t border-white/15 pt-6">
              <span aria-hidden className="text-sm text-ember tabular-nums">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-4 text-xl font-light tracking-tight text-white">{step.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-white/60">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
