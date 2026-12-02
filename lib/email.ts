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
  /** Rows shown as a two-column table, in order. Empty values are skipped. */
  rows: [label: string, value: string][];
  /** Sets Reply-To, so replying goes straight to the visitor. */
  replyTo?: string;
  attachments?: EmailAttachment[];
};

export type SendResult = { ok: true } | { ok: false; reason: "not-configured" | "failed" };

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function render(subject: string, rows: [string, string][]) {
  const filled = rows.filter(([, value]) => value.trim() !== "");
  const html = `<!doctype html><html><body style="font-family:Arial,sans-serif;color:#222">
<h2 style="font-size:18px;margin:0 0 16px">${escapeHtml(subject)}</h2>
<table cellpadding="8" style="border-collapse:collapse;font-size:14px">
${filled
  .map(
    ([label, value]) =>
      `<tr><td style="border:1px solid #ddd;background:#f7f7f7;font-weight:bold;vertical-align:top">${escapeHtml(label)}</td>` +
      `<td style="border:1px solid #ddd;white-space:pre-wrap">${escapeHtml(value)}</td></tr>`,
  )
  .join("\n")}
</table>
<p style="font-size:12px;color:#888;margin-top:16px">Sent from the form on mascotspincontrol.in</p>
</body></html>`;
  const text = `${subject}\n\n${filled.map(([label, value]) => `${label}: ${value}`).join("\n")}\n`;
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
      from: { email: from, name: env.FORM_EMAIL_FROM_NAME || "Mascot Spincontrol Website" },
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
