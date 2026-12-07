import { beforeEach, describe, expect, it, vi } from "vitest";

// The Worker's EMAIL binding and settings, as wrangler.jsonc provides them.
const send = vi.fn();
const env: Record<string, unknown> = {};
vi.mock("@opennextjs/cloudflare", () => ({
  getCloudflareContext: async () => ({ env }),
}));

const { sendEmail, submissionSubject } = await import("@/lib/email");

beforeEach(() => {
  send.mockReset().mockResolvedValue({ messageId: "test" });
  Object.assign(env, {
    EMAIL: { send },
    FORM_EMAIL_FROM: "website@mascotspincontrol.in",
    FORM_EMAIL_FROM_NAME: "Mascot Spincontrol Website",
    FORM_EMAIL_TO: "dilip@mascotspincontrol.in",
    CAREERS_EMAIL_TO: "hr-test@mascotspincontrol.in",
  });
});

describe("sendEmail", () => {
  it("sends website forms to FORM_EMAIL_TO from the website address", async () => {
    const result = await sendEmail({
      inbox: "forms",
      subject: "Website form: Contact Us – Test",
      rows: [["Name", "Test"]],
      replyTo: "visitor@example.com",
    });
    expect(result).toEqual({ ok: true });
    const message = send.mock.calls[0][0];
    // Like the old Shopify emails: "visitor@example.com <website@…>".
    expect(message.from).toEqual({ email: "website@mascotspincontrol.in", name: "visitor@example.com" });
    expect(message.to).toEqual(["dilip@mascotspincontrol.in"]);
    expect(message.replyTo).toBe("visitor@example.com");
    expect(message.subject).toBe("Website form: Contact Us – Test");
  });

  it("uses the website name as sender when the visitor gave no email", async () => {
    await sendEmail({ inbox: "forms", subject: "x", rows: [] });
    expect(send.mock.calls[0][0].from).toEqual({ email: "website@mascotspincontrol.in", name: "Mascot Spincontrol Website" });
  });

  it("writes the subject like the old form app, in India time", () => {
    // 19:49 UTC on 4 Dec = 01:19 AM on 5 Dec in India.
    expect(submissionSubject("Contact Us", new Date("2026-12-04T19:49:00Z"))).toBe(
      "New Contact Us submission received on 12/05/2026 at 01:19 AM",
    );
    expect(submissionSubject("Brochure Download", new Date("2026-12-05T07:19:00Z"))).toBe(
      "New Brochure Download submission received on 12/05/2026 at 12:49 PM",
    );
  });

  it("lays the email out like the old one, with email and phone links", async () => {
    await sendEmail({
      inbox: "forms",
      subject: "x",
      rows: [
        ["Name", "Test"],
        ["Email", "visitor@example.com"],
        ["Phone Number", "India +91 98788 73602"],
      ],
    });
    const { html, text } = send.mock.calls[0][0];
    expect(html).toContain("Hey Mascot,<br>Someone just submitted a response to your form.<br>Please find the details below:");
    expect(html).toContain('href="mailto:visitor@example.com"');
    expect(html).toContain('href="tel:+919878873602"');
    expect(text).toContain("Name:\nTest");
  });

  it("sends job applications to CAREERS_EMAIL_TO with the attachment", async () => {
    const pdf = new TextEncoder().encode("%PDF-1.4").buffer as ArrayBuffer;
    await sendEmail({
      inbox: "careers",
      subject: "Job application",
      rows: [["Job", "Consultant Dermatologist"]],
      attachments: [{ filename: "cv.pdf", type: "application/pdf", content: pdf }],
    });
    const message = send.mock.calls[0][0];
    expect(message.to).toEqual(["hr-test@mascotspincontrol.in"]);
    expect(message.attachments).toEqual([{ disposition: "attachment", filename: "cv.pdf", type: "application/pdf", content: pdf }]);
  });

  it("falls back to FORM_EMAIL_TO for careers and accepts several addresses", async () => {
    env.CAREERS_EMAIL_TO = "";
    env.FORM_EMAIL_TO = "a@mascotspincontrol.in, b@mascotspincontrol.in";
    await sendEmail({ inbox: "careers", subject: "x", rows: [] });
    expect(send.mock.calls[0][0].to).toEqual(["a@mascotspincontrol.in", "b@mascotspincontrol.in"]);
  });

  it("escapes visitor input in the HTML and skips empty rows", async () => {
    await sendEmail({
      inbox: "forms",
      subject: "x",
      rows: [
        ["Message", '<script>alert("x")</script>'],
        ["Empty", "  "],
      ],
    });
    const { html, text } = send.mock.calls[0][0];
    expect(html).toContain("&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;");
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("Empty");
    expect(text).toContain('Message:\n<script>alert("x")</script>');
  });

  it("reports not-configured without a binding, sender or recipient", async () => {
    env.EMAIL = undefined;
    expect(await sendEmail({ inbox: "forms", subject: "x", rows: [] })).toEqual({ ok: false, reason: "not-configured" });
    env.EMAIL = { send };
    env.FORM_EMAIL_TO = "";
    expect(await sendEmail({ inbox: "forms", subject: "x", rows: [] })).toEqual({ ok: false, reason: "not-configured" });
    expect(send).not.toHaveBeenCalled();
  });

  it("reports failure when Cloudflare rejects the message", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    send.mockRejectedValue(Object.assign(new Error("not verified"), { code: "E_RECIPIENT_PLAN_RESTRICTED" }));
    expect(await sendEmail({ inbox: "forms", subject: "x", rows: [] })).toEqual({ ok: false, reason: "failed" });
  });
});
