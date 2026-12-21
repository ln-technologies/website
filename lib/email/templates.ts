// Branded LN Technologies emails: black card, ember accent, white text.
// Email-safe markup only: tables, inline styles, no remote images or fonts,
// so nothing loads from outside and nothing can track the reader.
// Every visitor-supplied value goes through escapeHtml before it reaches html.

export type Inquiry = { name: string; email: string; budget: string; note: string };
export type RenderedEmail = { subject: string; html: string; text: string };

const EMBER = "#ff6b1a";
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Only a plain first name may appear in mail we send to an address we have
// not verified, so the form can't be used to deliver someone else's words.
// If any word is not a plain name (links, digits, punctuation), use none of it.
export function safeGreetingName(name: string): string | null {
  const words = name.trim().split(/\s+/);
  if (!words.every((w) => /^\p{L}[\p{L}'-]*$/u.test(w))) return null;
  return words[0].length <= 30 ? words[0] : null;
}

function oneLine(s: string, max: number): string {
  return s.replace(/[\r\n]+/g, " ").trim().slice(0, max);
}

type Layout = { preheader: string; eyebrow: string; title: string; body: string; footer: string };

function layout({ preheader, eyebrow, title, body, footer }: Layout): string {
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark light"><title>${escapeHtml(title)}</title></head>
<body style="margin:0;padding:0;background:#000000;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#000000;padding:32px 12px;">
<tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#0a0a0a;border:1px solid #1f1f1f;border-radius:16px;overflow:hidden;font-family:${FONT};">
<tr><td style="height:4px;background:${EMBER};font-size:0;line-height:0;">&nbsp;</td></tr>
<tr><td style="padding:28px 32px 4px;">
<div style="font-size:24px;font-weight:700;color:#ffffff;letter-spacing:-0.5px;">ln<span style="color:${EMBER};">.</span></div>
<div style="margin-top:20px;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:${EMBER};">${escapeHtml(eyebrow)}</div>
<h1 style="margin:8px 0 0;font-size:24px;line-height:1.3;font-weight:600;color:#ffffff;">${escapeHtml(title)}</h1>
</td></tr>
<tr><td style="padding:20px 32px 8px;color:rgba(255,255,255,0.78);font-size:15px;line-height:1.6;">${body}</td></tr>
<tr><td style="padding:20px 32px 28px;border-top:1px solid #1f1f1f;color:rgba(255,255,255,0.45);font-size:12px;line-height:1.6;">${footer}<br>LN Technologies · larpn.dev</td></tr>
</table>
</td></tr>
</table>
</body></html>`;
}

function fieldRows(rows: Array<[label: string, valueHtml: string]>): string {
  const cells = rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:12px 0;border-bottom:1px solid #1f1f1f;width:110px;vertical-align:top;font-size:12px;letter-spacing:1px;text-transform:uppercase;color:${EMBER};">${escapeHtml(label)}</td>` +
        `<td style="padding:12px 0;border-bottom:1px solid #1f1f1f;vertical-align:top;color:#ffffff;font-size:15px;line-height:1.6;white-space:pre-wrap;">${value}</td></tr>`,
    )
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${cells}</table>`;
}

export function renderOwnerEmail(i: Inquiry): RenderedEmail {
  const name = oneLine(i.name, 60);
  const note = i.note.trim() || "(none)";
  const email = escapeHtml(i.email);
  return {
    subject: `New inquiry — ${name}`,
    html: layout({
      preheader: `${name} · ${i.budget}`,
      eyebrow: "New inquiry",
      title: `${name} wants to talk`,
      body: fieldRows([
        ["Name", escapeHtml(i.name)],
        ["Email", `<a href="mailto:${email}" style="color:#ffffff;text-decoration:underline;">${email}</a>`],
        ["Budget", escapeHtml(i.budget)],
        ["Notes", escapeHtml(note)],
      ]),
      footer: "Reply to this email to answer them directly.",
    }),
    text: [
      "New inquiry from the LN Technologies contact form",
      "",
      `Name: ${i.name}`,
      `Email: ${i.email}`,
      `Budget: ${i.budget}`,
      "",
      "Notes:",
      note,
      "",
      "Reply to this email to answer them directly.",
    ].join("\n"),
  };
}

export function renderConfirmationEmail(name: string): RenderedEmail {
  const greeting = `Hi ${safeGreetingName(name) ?? "there"},`;
  const lines = [
    "Thanks for reaching out. We've received your message and will reply within 24 hours.",
    "If you'd like to add anything, just reply to this email.",
  ];
  const notice = "You're getting this because this address was entered on the contact form at larpn.dev. If that wasn't you, you can ignore this email.";
  return {
    subject: "We got your message — LN Technologies",
    html: layout({
      preheader: "We've received your message and will reply within 24 hours.",
      eyebrow: "Message received",
      title: "Thanks for reaching out",
      body:
        `<p style="margin:0 0 14px;">${escapeHtml(greeting)}</p>` +
        lines.map((l) => `<p style="margin:0 0 14px;">${escapeHtml(l)}</p>`).join("") +
        `<p style="margin:0;color:#ffffff;">— LN Technologies</p>`,
      footer: `${escapeHtml(notice)}<br>info@larpn.dev`,
    }),
    text: [greeting, "", ...lines, "", "— LN Technologies", "info@larpn.dev", "", notice].join("\n"),
  };
}

export function renderFaqEmail(q: { question: string; submittedBy: string }): RenderedEmail {
  return {
    subject: "FAQ for review — LN Technologies",
    html: layout({
      preheader: oneLine(q.question, 90),
      eyebrow: "Community FAQ",
      title: "New question for review",
      body: fieldRows([
        ["Question", escapeHtml(q.question)],
        ["From", escapeHtml(q.submittedBy)],
      ]),
      footer: "Sent from the community FAQ page.",
    }),
    text: [
      "New question for review from the community FAQ page",
      "",
      `Question: ${q.question}`,
      `From: ${q.submittedBy}`,
    ].join("\n"),
  };
}
