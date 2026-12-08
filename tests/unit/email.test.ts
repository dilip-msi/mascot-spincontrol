import { beforeEach, describe, expect, it, vi } from "vitest";

// Settings as wrangler.jsonc (vars) and the RESEND_API_KEY secret provide them.
const env: Record<string, unknown> = {};
// Resend's API: the JSON body of each request is what we check.
const fetchMock = vi.fn<(url: string, init: RequestInit) => Promise<Response>>();
vi.stubGlobal("fetch", fetchMock);
const send = { get mock() { return { calls: fetchMock.mock.calls.map(([, init]) => [JSON.parse(String(init.body))]) }; } };
vi.mock("@opennextjs/cloudflare", () => ({
  getCloudflareContext: async () => ({ env }),
}));

const { sendEmail, submissionSubject } = await import("@/lib/email");

beforeEach(() => {
  fetchMock.mockReset().mockResolvedValue(new Response(JSON.stringify({ id: "test" }), { status: 200 }));
  Object.assign(env, {
    RESEND_API_KEY: "re_test",
    FORM_EMAIL_FROM: "website@notify.mascotspincontrol.in",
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
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.resend.com/emails");
    expect(new Headers(init.headers).get("Authorization")).toBe("Bearer re_test");
    const message = send.mock.calls[0][0];
    // Like the old Shopify emails: "visitor@example.com <website@…>".
    expect(message.from).toBe('"visitor@example.com" <website@notify.mascotspincontrol.in>');
    expect(message.to).toEqual(["dilip@mascotspincontrol.in"]);
    expect(message.reply_to).toBe("visitor@example.com");
    expect(message.subject).toBe("Website form: Contact Us – Test");
  });

  it("uses the website name as sender when the visitor gave no email", async () => {
    await sendEmail({ inbox: "forms", subject: "x", rows: [] });
    expect(send.mock.calls[0][0].from).toBe('"Mascot Spincontrol Website" <website@notify.mascotspincontrol.in>');
  });

  it("keeps a visitor's quotes or line breaks out of the From header", async () => {
    await sendEmail({ inbox: "forms", subject: "x", rows: [], replyTo: 'a"b\r\nBcc: x@y.z' });
    expect(send.mock.calls[0][0].from).toBe('"ab  Bcc: x@y.z" <website@notify.mascotspincontrol.in>');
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
    expect(message.attachments).toEqual([{ filename: "cv.pdf", content: btoa("%PDF-1.4"), content_type: "application/pdf" }]);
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

  it("reports not-configured without an API key, sender or recipient", async () => {
    env.RESEND_API_KEY = "";
    expect(await sendEmail({ inbox: "forms", subject: "x", rows: [] })).toEqual({ ok: false, reason: "not-configured" });
    env.RESEND_API_KEY = "re_test";
    env.FORM_EMAIL_TO = "";
    expect(await sendEmail({ inbox: "forms", subject: "x", rows: [] })).toEqual({ ok: false, reason: "not-configured" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("reports failure when Resend rejects the email or can't be reached", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    fetchMock.mockResolvedValue(new Response('{"message":"The notify.mascotspincontrol.in domain is not verified"}', { status: 403 }));
    expect(await sendEmail({ inbox: "forms", subject: "x", rows: [] })).toEqual({ ok: false, reason: "failed" });
    fetchMock.mockRejectedValue(new Error("network down"));
    expect(await sendEmail({ inbox: "forms", subject: "x", rows: [] })).toEqual({ ok: false, reason: "failed" });
  });
});
