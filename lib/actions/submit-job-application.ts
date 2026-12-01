"use server";

export type ApplicationState = { status: "idle" | "success" | "error"; message: string };

const HR_EMAIL = "hr@mascotspincontrol.in";
const MAX_RESUME_BYTES = 5 * 1024 * 1024;
const RESUME_TYPES = [".pdf", ".doc", ".docx"];

/**
 * Receives job applications from /careers/<job> (replaces CareerHire).
 *
 * Validates the fields and the résumé file. Delivery to HR by email needs the
 * company's email provider (FORM_EMAIL_* environment variables), like the other
 * site forms; until then applicants are told to email HR directly.
 */
export async function submitJobApplication(_prev: ApplicationState, formData: FormData): Promise<ApplicationState> {
  // Honeypot: bots fill every field, people never see this one.
  if (formData.get("company_website")) return { status: "success", message: "Thank you for applying!" };

  const firstName = String(formData.get("firstName") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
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

  if (!process.env.FORM_EMAIL_TO) {
    return {
      status: "error",
      message: `Sorry, applications can't be sent from the website yet. Please email your resume to ${HR_EMAIL}.`,
    };
  }

  // Email delivery (with the resume attached) is added once the provider details are supplied.
  return { status: "error", message: `Applications are not set up yet. Please email your resume to ${HR_EMAIL}.` };
}
