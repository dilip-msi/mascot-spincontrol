"use server";

import { forms } from "@/lib/forms";

export type FormState = { status: "idle" | "success" | "error"; message: string };

/**
 * Receives website form submissions.
 *
 * Email delivery is not configured yet: it needs the company's email provider
 * details (FORM_EMAIL_* environment variables). Until then submissions are
 * validated and rejected with a clear message rather than silently lost.
 */
export async function submitForm(_prev: FormState, formData: FormData): Promise<FormState> {
  const formId = String(formData.get("formId") ?? "");
  const definition = forms[formId];
  if (!definition) return { status: "error", message: "Unknown form." };

  // Honeypot: bots fill every field, people never see this one.
  if (formData.get("company_website")) return { status: "success", message: definition.successMessage };

  const missing = definition.fields
    .filter((f) => f.required && !String(formData.get(f.name) ?? "").trim())
    .map((f) => f.label);
  if (missing.length > 0) {
    return { status: "error", message: `Please fill in: ${missing.join(", ")}.` };
  }

  if (!process.env.FORM_EMAIL_TO) {
    return {
      status: "error",
      message: "Sorry, this form can't be sent yet. Please email us at info@mascotspincontrol.in.",
    };
  }

  // Email delivery is added once the provider details are supplied.
  return { status: "error", message: "Form delivery is not set up yet." };
}
