import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Email } from "@/lib/email";

const sendEmail = vi.fn<(email: Email) => Promise<{ ok: true } | { ok: false; reason: "not-configured" | "failed" }>>();
vi.mock("@/lib/email", async (original) => ({
  ...(await original<typeof import("@/lib/email")>()),
  sendEmail: (email: Email) => sendEmail(email),
}));

const { submitForm } = await import("@/lib/actions/submit-form");
const { submitJobApplication } = await import("@/lib/actions/submit-job-application");

const idle = { status: "idle" as const, message: "" };
const form = (fields: Record<string, string | File>) => {
  const data = new FormData();
  for (const [k, v] of Object.entries(fields)) data.append(k, v);
  return data;
};

const contact = {
  formId: "contact",
  name: "Test Visitor",
  email: "visitor@example.com",
  phone: "9876543210",
  phone_country: "India +91",
  location: "Mumbai",
  company: "Test Brand",
  claims: "SPF Value",
  turnaround: "3 to 5 business days",
};

beforeEach(() => {
  sendEmail.mockReset().mockResolvedValue({ ok: true });
});

describe("submitForm (website forms)", () => {
  it("emails a complete contact form and thanks the visitor", async () => {
    const result = await submitForm(idle, form(contact));
    expect(result).toEqual({ status: "success", message: "Thank you for contacting us! We will get back to you within 48 hours." });
    const email = sendEmail.mock.calls[0][0];
    expect(email.inbox).toBe("forms");
    expect(email.subject).toMatch(/^New Contact Us submission received on \d\d\/\d\d\/\d{4} at \d\d:\d\d [AP]M$/);
    expect(email.replyTo).toBe("visitor@example.com");
    expect(email.rows).toContainEqual(["Phone Number", "India +91 9876543210"]);
    expect(email.rows).toContainEqual(["Desired Claims", "SPF Value"]);
  });

  it("names the form and the test in the subject for Inquire Now and the brochure", async () => {
    await submitForm(idle, form({ ...contact, service: "SPF Value", page: "/pages/contact?service=SPF%20Value" }));
    const enquiry = sendEmail.mock.calls[0][0];
    expect(enquiry.subject).toMatch(/^New Product Enquiry \(SPF Value\) submission received on /);
    expect(enquiry.rows[0]).toEqual(["Enquiry For", "SPF Value"]);
    expect(enquiry.rows).toContainEqual(["Submitted From", "/pages/contact?service=SPF%20Value"]);

    await submitForm(idle, form({ ...contact, formId: "brochure" }));
    expect(sendEmail.mock.calls[1][0].subject).toMatch(/^New Brochure Download submission received on /);
  });

  it("lists every missing required field and sends nothing", async () => {
    const result = await submitForm(idle, form({ formId: "contact", name: "Only a name" }));
    expect(result.status).toBe("error");
    expect(result.message).toContain("Email");
    expect(result.message).toContain("Desired Claims");
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("rejects an invalid email address", async () => {
    const result = await submitForm(idle, form({ ...contact, email: "not-an-email" }));
    expect(result).toEqual({ status: "error", message: "Please enter a valid email address." });
  });

  it("rejects unknown forms", async () => {
    expect(await submitForm(idle, form({ formId: "nope" }))).toEqual({ status: "error", message: "Unknown form." });
  });

  it("silently accepts bot submissions (honeypot) without emailing", async () => {
    const result = await submitForm(idle, form({ ...contact, company_website: "spam.example" }));
    expect(result.status).toBe("success");
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("tells the visitor where to write when sending fails", async () => {
    sendEmail.mockResolvedValue({ ok: false, reason: "failed" });
    const result = await submitForm(idle, form(contact));
    expect(result).toEqual({ status: "error", message: "Sorry, your message couldn't be sent. Please email us at info@mascotspincontrol.in." });
  });
});

describe("submitJobApplication", () => {
  const resume = (name = "cv.pdf", size = 100, type = "application/pdf") => new File([new Uint8Array(size)], name, { type });
  const application = (overrides: Record<string, string | File> = {}) =>
    form({ job: "Consultant Dermatologist", firstName: "Test", lastName: "Applicant", email: "applicant@example.com", phone: "+91 99999 00000", resume: resume(), coverLetter: "Hello", ...overrides });

  it("emails the application to the careers inbox with the resume attached", async () => {
    const result = await submitJobApplication(idle, application());
    expect(result.status).toBe("success");
    const email = sendEmail.mock.calls[0][0];
    expect(email.inbox).toBe("careers");
    expect(email.subject).toMatch(/^New Job Application \(Consultant Dermatologist\) submission received on /);
    expect(email.replyTo).toBe("applicant@example.com");
    expect(email.attachments?.[0]).toMatchObject({ filename: "cv.pdf", type: "application/pdf" });
    expect(email.attachments?.[0].content.byteLength).toBe(100);
  });

  it("requires a first name and email", async () => {
    const result = await submitJobApplication(idle, application({ firstName: "", email: "" }));
    expect(result).toEqual({ status: "error", message: "Please fill in: First Name, Email." });
  });

  it("requires a resume", async () => {
    const data = application();
    data.delete("resume");
    expect(await submitJobApplication(idle, data)).toEqual({ status: "error", message: "Please upload your resume." });
  });

  it("accepts only PDF and Word files", async () => {
    const result = await submitJobApplication(idle, application({ resume: resume("cv.exe") }));
    expect(result.message).toBe("Please upload your resume as a PDF or Word file.");
    expect((await submitJobApplication(idle, application({ resume: resume("cv.docx") }))).status).toBe("success");
  });

  it("rejects resumes over 5 MB", async () => {
    const result = await submitJobApplication(idle, application({ resume: resume("cv.pdf", 5 * 1024 * 1024 + 1) }));
    expect(result.message).toBe("Your resume is larger than 5 MB. Please upload a smaller file.");
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("points applicants to HR when sending fails", async () => {
    sendEmail.mockResolvedValue({ ok: false, reason: "not-configured" });
    const result = await submitJobApplication(idle, application());
    expect(result.message).toBe("Sorry, your application couldn't be sent. Please email your resume to hr@mascotspincontrol.in.");
  });
});
