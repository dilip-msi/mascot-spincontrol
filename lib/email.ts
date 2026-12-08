import { getCloudflareContext } from "@opennextjs/cloudflare";

/**
 * Sends email through Resend's web API (https://resend.com/docs/api-reference/emails/send-email),
 * from an address on the notify.mascotspincontrol.in subdomain. The root domain's
 * mail records (Outlook / Microsoft 365) are never involved.
 *
 * Settings (wrangler.jsonc → "vars", or .env.local when running locally):
 *   FORM_EMAIL_FROM / FORM_EMAIL_FROM_NAME  sender (on the domain verified in Resend)
 *   FORM_EMAIL_TO                           website form submissions (contact, brochure, …)
 *   CAREERS_EMAIL_TO                        job applications (falls back to FORM_EMAIL_TO)
 * Secret (never in wrangler.jsonc or git):
 *   RESEND_API_KEY   `npx wrangler secret put RESEND_API_KEY` for Cloudflare, .env.local locally
 */

export type EmailAttachment = { filename: string; type: string; content: ArrayBuffer };

export type Email = {
  /** Which inbox: website forms (FORM_EMAIL_TO) or job applications (CAREERS_EMAIL_TO). */
  inbox: "forms" | "careers";
  subject: string;
  /** Rows shown label-over-value, in order. Empty values are skipped. */
  rows: [label: string, value: string][];
  /**
   * The visitor's email. Shown as the sender's name (as the old Shopify form
   * app did: "visitor@gmail.com <our address>") and used as Reply-To, so
   * replying goes straight to the visitor. The message itself is always sent
   * from FORM_EMAIL_FROM: Cloudflare only sends from our own domain.
   */
  replyTo?: string;
  attachments?: EmailAttachment[];
};

export type SendResult = { ok: true } | { ok: false; reason: "not-configured" | "failed" };

/**
 * "New Contact Us submission received on 12/05/2026 at 01:19 AM", as the old
 * Shopify form app wrote it, so the team sees which form it came from and when.
 * The time is India time (the office's), whatever the server's time zone.
 */
export function submissionSubject(source: string, when = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kolkata",
      month: "2-digit",
      day: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
      .formatToParts(when)
      .map((p) => [p.type, p.value]),
  );
  return `New ${source} submission received on ${parts.month}/${parts.day}/${parts.year} at ${parts.hour}:${parts.minute} ${parts.dayPeriod.toUpperCase()}`;
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const isEmailAddress = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
const isPhoneLabel = (label: string) => /phone|contact number/i.test(label);
const link = "color:#1155cc;text-decoration:none";

/** Emails become mailto: links and phone numbers tel: links, as in the old emails. */
function valueHtml(label: string, value: string) {
  const safe = escapeHtml(value);
  if (isEmailAddress(value)) return `<a href="mailto:${safe}" style="${link}">${safe}</a>`;
  if (isPhoneLabel(label)) {
    // "India +91 98788 73602" → +919878873602
    const number = value.replace(/^[^+\d]*/, "").replace(/[^+\d]/g, "");
    if (number) return `<a href="tel:${number}" style="${link}">${escapeHtml(number)}</a>`;
  }
  return `<span style="white-space:pre-wrap">${safe}</span>`;
}

/** The old Shopify (HulkApps) form email: a greeting box, then each field's label over its value. */
function render(subject: string, rows: [string, string][]) {
  const filled = rows.filter(([, value]) => value.trim() !== "");
  const cell = "padding:24px 38px;font-family:Arial,Helvetica,sans-serif;color:#222";
  const html = `<!doctype html><html><body style="margin:0;padding:16px;background:#fff">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;border:1px solid #ccc;border-collapse:collapse;margin:0 auto">
<tr><td style="${cell};font-size:17px;line-height:1.5;border-bottom:1px solid #ccc">Hey Mascot,<br>Someone just submitted a response to your form.<br>Please find the details below:</td></tr>
<tr><td style="${cell};padding-top:30px;padding-bottom:10px">
${filled
  .map(
    ([label, value]) =>
      `<p style="margin:0 0 12px;font-size:18px;font-weight:bold">${escapeHtml(label)}:</p>` +
      `<p style="margin:0 0 30px;font-size:17px;line-height:1.5">${valueHtml(label, value)}</p>`,
  )
  .join("\n")}
</td></tr>
</table>
</body></html>`;
  const intro = "Hey Mascot,\nSomeone just submitted a response to your form.\nPlease find the details below:";
  const details = filled.map(([label, value]) => `${label}:\n${value}`).join("\n\n");
  const text = `${intro}\n\n${details}\n\n(${subject})\n`;
  return { html, text };
}

type Settings = Partial<Record<"RESEND_API_KEY" | "FORM_EMAIL_FROM" | "FORM_EMAIL_FROM_NAME" | "FORM_EMAIL_TO" | "CAREERS_EMAIL_TO", string>>;

/** process.env (.env.local, Vercel), then Cloudflare's vars and secrets when running as a Worker. */
async function settings(): Promise<Settings> {
  let env: Settings = {};
  try {
    env = (await getCloudflareContext({ async: true })).env as Settings;
  } catch {
    // Not running on Cloudflare (or its dev proxy).
  }
  // .env.local wins locally, so a value can be overridden for a test without editing wrangler.jsonc.
  const read = (key: keyof Settings) => process.env[key] || env[key] || undefined;
  return {
    RESEND_API_KEY: read("RESEND_API_KEY"),
    FORM_EMAIL_FROM: read("FORM_EMAIL_FROM"),
    FORM_EMAIL_FROM_NAME: read("FORM_EMAIL_FROM_NAME"),
    FORM_EMAIL_TO: read("FORM_EMAIL_TO"),
    CAREERS_EMAIL_TO: read("CAREERS_EMAIL_TO"),
  };
}

/** `"visitor@gmail.com" <website@notify…>`: the name is quoted, and the visitor can't break out of it. */
function fromHeader(name: string, address: string) {
  const safe = name.replace(/[\r\n]/g, " ").replace(/["\\]/g, "").trim();
  return safe ? `"${safe}" <${address}>` : address;
}

function toBase64(buffer: ArrayBuffer) {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}

export async function sendEmail(email: Email): Promise<SendResult> {
  const env = await settings();
  const from = env.FORM_EMAIL_FROM;
  const address = email.inbox === "careers" ? env.CAREERS_EMAIL_TO || env.FORM_EMAIL_TO : env.FORM_EMAIL_TO;
  const to = (address ?? "")
    .split(",")
    .map((address) => address.trim())
    .filter(Boolean);
  if (!env.RESEND_API_KEY || !from || to.length === 0) {
    // Names only, never values: shows in the host's logs (Vercel → Logs, Cloudflare → Workers Logs).
    const missing = [
      !env.RESEND_API_KEY && "RESEND_API_KEY",
      !from && "FORM_EMAIL_FROM",
      to.length === 0 && (email.inbox === "careers" ? "CAREERS_EMAIL_TO / FORM_EMAIL_TO" : "FORM_EMAIL_TO"),
    ].filter(Boolean);
    console.error("[email] Not sent: missing setting(s)", missing.join(", "));
    return { ok: false, reason: "not-configured" };
  }

  const { html, text } = render(email.subject, email.rows);
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        // Sender name = the visitor's email (as the old Shopify emails showed it).
        from: fromHeader(email.replyTo || env.FORM_EMAIL_FROM_NAME || "Mascot Spincontrol Website", from),
        to,
        subject: email.subject,
        html,
        text,
        ...(email.replyTo ? { reply_to: email.replyTo } : {}),
        ...(email.attachments?.length
          ? {
              attachments: email.attachments.map((a) => ({
                filename: a.filename,
                content: toBase64(a.content),
                content_type: a.type,
              })),
            }
          : {}),
      }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) {
      // e.g. 403 "domain is not verified", 422 invalid address, 429 rate limit.
      console.error("[email] Resend rejected the email", response.status, await response.text().catch(() => ""));
      return { ok: false, reason: "failed" };
    }
    return { ok: true };
  } catch (error) {
    console.error("[email] Resend request failed", error);
    return { ok: false, reason: "failed" };
  }
}
