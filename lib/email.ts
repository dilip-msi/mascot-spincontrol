import { getCloudflareContext } from "@opennextjs/cloudflare";

/**
 * Sends email with Cloudflare Email Service, through the Worker's `EMAIL`
 * binding (wrangler.jsonc → "send_email"). No API key is involved.
 *
 * Settings live in wrangler.jsonc → "vars":
 *   FORM_EMAIL_FROM / FORM_EMAIL_FROM_NAME  sender (an address on the onboarded domain)
 *   FORM_EMAIL_TO                           website form submissions (contact, brochure, …)
 *   CAREERS_EMAIL_TO                        job applications (falls back to FORM_EMAIL_TO)
 *
 * On the Workers Free plan, Cloudflare delivers only to destination addresses
 * verified in the account (Email Service → Email Routing → Destination
 * Addresses). Locally the binding is simulated: the email is printed, not sent.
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

export async function sendEmail(email: Email): Promise<SendResult> {
  const { env } = await getCloudflareContext({ async: true });
  const from = env.FORM_EMAIL_FROM;
  const address = email.inbox === "careers" ? env.CAREERS_EMAIL_TO || env.FORM_EMAIL_TO : env.FORM_EMAIL_TO;
  const to = (address ?? "")
    .split(",")
    .map((address) => address.trim())
    .filter(Boolean);
  if (!env.EMAIL || !from || to.length === 0) return { ok: false, reason: "not-configured" };

  const { html, text } = render(email.subject, email.rows);
  try {
    await env.EMAIL.send({
      // Sender name = the visitor's email (as the old Shopify emails showed it).
      from: { email: from, name: email.replyTo || env.FORM_EMAIL_FROM_NAME || "Mascot Spincontrol Website" },
      to,
      subject: email.subject,
      html,
      text,
      ...(email.replyTo ? { replyTo: email.replyTo } : {}),
      ...(email.attachments?.length
        ? {
            attachments: email.attachments.map((a) => ({
              disposition: "attachment" as const,
              filename: a.filename,
              type: a.type,
              content: a.content,
            })),
          }
        : {}),
    });
    return { ok: true };
  } catch (error) {
    // Cloudflare errors carry a `code`, e.g. E_RECIPIENT_PLAN_RESTRICTED when the
    // recipient isn't a verified destination address on the Free plan.
    const code = error && typeof error === "object" && "code" in error ? String(error.code) : "";
    console.error("[email] Cloudflare Email Service failed", code, error);
    return { ok: false, reason: "failed" };
  }
}
