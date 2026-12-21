"use client";

import { FormEvent, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Check, ChevronDown, Plus, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import { submitForm, SubmitError } from "@/lib/submit-form";
import { sanitizeUserText } from "@/lib/sanitize";
import { BUDGETS } from "@/lib/contact-options";

const FALLBACK_MAILTO = "info@larpn.dev";

// ─── Inline underline input that grows with content ────────────────────────

function InlineInput({
  value,
  onChange,
  placeholder,
  type = "text",
  required = true,
  maxLength = 120,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  type?: string;
  required?: boolean;
  /** Defensive cap so the field can't be inflated into a UI-freezing string. */
  maxLength?: number;
}) {
  const displayLen = Math.max(value.length, placeholder.length);
  return (
    <input
      type={type}
      aria-label={type === "email" ? "Email address" : "Your name"}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      required={required}
      maxLength={maxLength}
      style={{ width: `${displayLen + 1.5}ch` }}
      className="max-w-full bg-transparent border-b border-white/25 hover:border-white/50 focus:border-ember outline-none text-white font-normal px-1 pb-0.5 placeholder:text-white/30 transition-colors"
    />
  );
}

// ─── Inline dropdown for budget ────────────────────────────────────────────

function BudgetSelect({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (v: string) => void;
}) {
  return (
    <span className="relative inline-flex max-w-full items-center">
      <select
        aria-label="Budget"
        value={value ?? ""}
        required
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "cursor-pointer appearance-none bg-transparent border-b border-white/25 hover:border-white/50 focus:border-ember outline-none pl-1 pr-6 pb-0.5 transition-colors [field-sizing:content] max-w-full",
          value ? "text-white" : "text-white/55"
        )}
      >
        <option value="" disabled>pick a tier</option>
        {BUDGETS.map((tier) => <option key={tier} value={tier}>{tier}</option>)}
      </select>
      <ChevronDown size={14} className="absolute right-1 pointer-events-none text-ember" />
    </span>
  );
}

// ─── Main form ─────────────────────────────────────────────────────────────

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [budget, setBudget] = useState<string | null>(null);
  const [showNote, setShowNote] = useState(false);
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Honeypot — hidden field bots auto-fill but humans never touch.
  const honeypotRef = useRef<HTMLInputElement>(null);

  const ready = name.trim().length >= 2 && email.trim() && budget && !submitting;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!ready || !budget) return;

    const cleanName = sanitizeUserText(name, 120);
    const cleanEmail = sanitizeUserText(email, 120);
    const cleanNote = sanitizeUserText(note, 2000);

    setSubmitting(true);
    setError(null);
    try {
      await submitForm("/api/contact", {
        name: cleanName,
        email: cleanEmail,
        budget,
        note: cleanNote,
        honeypot: honeypotRef.current?.value ?? "",
      });
      setSent(true);
    } catch (err) {
      setError(err instanceof SubmitError && err.status === 429
        ? "You’ve sent a few messages already. Please try again later, or email info@larpn.dev."
        : "We couldn’t confirm delivery. Your message is still here.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-3xl mx-auto pt-10">
      <div className="relative bg-ink-soft/80 backdrop-blur-sm border border-white/10 rounded-3xl p-6 sm:p-14 overflow-hidden">
        {/* soft ember accent in the corner of the card */}
        <div
          className="absolute -top-20 -right-20 w-64 h-64 rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(255,107,26,0.08), transparent 70%)" }}
        />

        <AnimatePresence initial={false} mode="popLayout">
          {sent ? (
            <div key="sent" role="status" className="text-center">
              <SentCard name={name} />
              <button
                type="button"
                className="text-sm text-ember hover:underline"
                onClick={() => {
                  setName("");
                  setEmail("");
                  setBudget(null);
                  setNote("");
                  setShowNote(false);
                  setSent(false);
                }}
              >
                Send another message
              </button>
            </div>
          ) : (
            <motion.form
              key="form"
              onSubmit={handleSubmit}
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.97, y: -8 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="relative"
            >
              {/* Honeypot — visually hidden, off-tab-order, screen-reader hidden */}
              <div
                aria-hidden
                style={{
                  position: "absolute",
                  left: "-9999px",
                  top: "auto",
                  width: 1,
                  height: 1,
                  overflow: "hidden",
                }}
              >
                <label>
                  Leave this field blank
                  <input
                    ref={honeypotRef}
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </label>
              </div>

              <p className="page-kicker mb-10">
                ▸ A short message
              </p>

              <div className="text-white text-lg sm:text-2xl font-light leading-[2.2] tracking-tight">
                <span>
                  Hi LN Technologies, I&apos;m{" "}
                  <InlineInput
                    value={name}
                    onChange={setName}
                    placeholder="your name"
                  />{" "}
                  and you can reach me at{" "}
                  <InlineInput
                    value={email}
                    onChange={setEmail}
                    placeholder="your@email.com"
                    type="email"
                  />
                  .
                </span>
                <br />
                <span className="inline-block max-w-full mt-2">
                  I&apos;m looking for{" "}
                  <BudgetSelect value={budget} onChange={setBudget} />.
                </span>
              </div>

              {/* Optional notes — only revealed on request */}
              <div className="mt-10">
                <button
                  type="button"
                  onClick={() => setShowNote((s) => !s)}
                  className="inline-flex items-center gap-2 text-white/50 hover:text-ember text-sm font-light transition-colors group"
                >
                  <span className="w-5 h-5 rounded-full border border-white/20 group-hover:border-ember flex items-center justify-center transition-colors">
                    {showNote ? (
                      <Minus size={11} strokeWidth={2.5} />
                    ) : (
                      <Plus size={11} strokeWidth={2.5} />
                    )}
                  </span>
                  {showNote ? "nevermind, hide notes" : "want to share more?"}
                </button>

                <AnimatePresence>
                  {showNote && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, marginTop: 0 }}
                      animate={{ opacity: 1, height: "auto", marginTop: 20 }}
                      exit={{ opacity: 0, height: 0, marginTop: 0 }}
                      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <textarea
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        rows={4}
                        aria-label="Project notes"
                        maxLength={2000}
                        placeholder="Tell us about your project, timeline, what success looks like — anything we should know."
                        className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-white text-base sm:text-sm font-light leading-relaxed placeholder:text-white/30 focus:border-ember focus:outline-none transition-colors resize-none"
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {error && (
                <p role="alert" className="mt-8 text-ember text-sm font-light leading-relaxed">
                  {error}{" "}
                  <a className="underline underline-offset-4" href={`mailto:${FALLBACK_MAILTO}?subject=Project%20inquiry&body=${encodeURIComponent([name, email, budget, note].join("\n"))}`}>
                    Open in your email app
                  </a>
                </p>
              )}

              {/* Submit row */}
              <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-white/60 text-xs font-light tracking-wide">
                  We’ll reply within 24 hours
                </p>
                <button
                  type="submit"
                  disabled={!ready}
                  className={cn(
                    "group inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-medium transition-all",
                    ready
                      ? "bg-white text-black hover:bg-ember hover:text-white"
                      : "bg-white/10 text-white/30 cursor-not-allowed"
                  )}
                >
                  {submitting ? "Sending…" : "Send"}
                  <ArrowUpRight
                    size={15}
                    className={cn(
                      "transition-transform",
                      ready &&
                        "group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    )}
                  />
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ─── Sent confirmation ─────────────────────────────────────────────────────

function SentCard({ name }: { name: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="text-center py-10"
    >
      <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-ember/10 border border-ember/30 mb-6">
        <Check size={22} className="text-ember" strokeWidth={2} />
      </div>
      <p className="page-kicker mb-3">
        ▸ Message sent
      </p>
      <h3 className="text-white text-3xl font-light tracking-tight mb-3">
        Thanks{name ? `, ${name.split(" ")[0]}` : ""}.
      </h3>
      <p className="page-copy max-w-sm mx-auto">
        We&apos;ve got your message. Expect to hear from us within 24 hours — no
        templates, just a real reply.
      </p>
    </motion.div>
  );
}
