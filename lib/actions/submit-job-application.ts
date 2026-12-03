"use server";

import { sendEmail } from "@/lib/email";

export type ApplicationState = { status: "idle" | "success" | "error"; message: string };

const HR_EMAIL = "hr@mascotspincontrol.in";
const MAX_RESUME_BYTES = 5 * 1024 * 1024;
const RESUME_TYPES = [".pdf", ".doc", ".docx"];

/**
 * Receives job applications from /careers/<job> (replaces CareerHire) and
 * emails them, with the resume attached, to CAREERS_EMAIL_TO (or FORM_EMAIL_TO).
 * See lib/email.ts for settings.
 */
export async function submitJobApplication(_prev: ApplicationState, formData: FormData): Promise<ApplicationState> {
  // Honeypot: bots fill every field, people never see this one.
  if (formData.get("company_website")) return { status: "success", message: "Thank you for applying!" };

  const value = (name: string) => String(formData.get(name) ?? "").trim();
  const job = value("job");
  const firstName = value("firstName");
  const lastName = value("lastName");
  const email = value("email");
  const resume = formData.get("resume");

  const missing = [!firstName && "First Name", !email && "Email"].filter(Boolean);
  if (missing.length) return { status: "error", message: `Please fill in: ${missing.join(", ")}.` };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { status: "error", message: "Please enter a valid email address." };

  if (!(resume instanceof File) || resume.size === 0) {
    return { status: "error", message: "Please upload your resume." };
  }
  if (!RESUME_TYPES.some((ext) => resume.name.toLowerCase().endsWith(ext))) {
    return { status: "error", message: "Please upload your resume as a PDF or Word file." };
  }
  if (resume.size > MAX_RESUME_BYTES) {
    return { status: "error", message: "Your resume is larger than 5 MB. Please upload a smaller file." };
  }

  const fullName = `${firstName} ${lastName}`.trim();
  const result = await sendEmail({
    inbox: "careers",
    subject: `Job application: ${job || "Careers"} – ${fullName}`,
    rows: [
      ["Job", job],
      ["First Name", firstName],
      ["Last Name", lastName],
      ["Email", email],
      ["Phone", value("phone")],
      ["Resume", `${resume.name} (attached)`],
      ["Cover Letter", value("coverLetter")],
    ],
    replyTo: email,
    attachments: [
      {
        filename: resume.name,
        type: resume.type || "application/octet-stream",
        content: await resume.arrayBuffer(),
      },
    ],
  });

  if (!result.ok) {
    return {
      status: "error",
      message: `Sorry, your application couldn't be sent. Please email your resume to ${HR_EMAIL}.`,
    };
  }
  return { status: "success", message: "Thank you for applying! Our team will review your application and get back to you." };
}
