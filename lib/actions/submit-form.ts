"use server";

import { sendEmail } from "@/lib/email";
import { forms } from "@/lib/forms";

export type FormState = { status: "idle" | "success" | "error"; message: string };

const FALLBACK_EMAIL = "info@mascotspincontrol.in";
const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

/**
 * Receives website form submissions (contact, brochure, volunteer, pledge,
 * clients) and emails them to FORM_EMAIL_TO. See lib/email.ts for settings.
 */
export async function submitForm(_prev: FormState, formData: FormData): Promise<FormState> {
  const formId = String(formData.get("formId") ?? "");
  const definition = forms[formId];
  if (!definition) return { status: "error", message: "Unknown form." };

  // Honeypot: bots fill every field, people never see this one.
  if (formData.get("company_website")) return { status: "success", message: definition.successMessage };

  const value = (name: string) => String(formData.get(name) ?? "").trim();

  const missing = definition.fields.filter((f) => f.required && !value(f.name)).map((f) => f.label);
  if (missing.length > 0) {
    return { status: "error", message: `Please fill in: ${missing.join(", ")}.` };
  }
  const email = definition.fields.find((f) => f.type === "email");
  if (email && value(email.name) && !isEmail(value(email.name))) {
    return { status: "error", message: "Please enter a valid email address." };
  }

  const rows: [string, string][] = definition.fields.map((f) => [
    f.label,
    f.type === "tel" && value(f.name) ? `${value(`${f.name}_country`)} ${value(f.name)}`.trim() : value(f.name),
  ]);
  const name = definition.fields.find((f) => f.name === "name");

  const result = await sendEmail({
    inbox: "forms",
    subject: `Website form: ${definition.title}${name && value(name.name) ? ` – ${value(name.name)}` : ""}`,
    rows: [["Form", definition.title], ...rows],
    replyTo: email && isEmail(value(email.name)) ? value(email.name) : undefined,
  });

  if (!result.ok) {
    return {
      status: "error",
      message: `Sorry, your message couldn't be sent. Please email us at ${FALLBACK_EMAIL}.`,
    };
  }
  return { status: "success", message: definition.successMessage };
}
