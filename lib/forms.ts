/**
 * Form definitions, copied from the live site's HulkApps forms
 * (design-reference/features.md → "Form field summaries").
 */

export type FieldType = "text" | "email" | "tel" | "textarea" | "select";

export type FormField = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: string[];
};

export type FormDefinition = {
  title: string;
  /**
   * Names the form in the email subject ("New <emailName> submission received
   * on …"), so the team knows which form the visitor used.
   */
  emailName: string;
  submitLabel: string;
  successMessage: string;
  /** Live contact form: no border box and no title (the page heading introduces it). */
  plain?: boolean;
  /** After a successful submission, send the visitor here (e.g. the brochure PDF). */
  redirectToBrochure?: boolean;
  fields: FormField[];
};

const turnaround: FormField = {
  name: "turnaround",
  label: "Turnaround time",
  type: "select",
  required: true,
  options: ["Urgent (within 24 hours)", "3 to 5 business days"],
};

export const forms: Record<string, FormDefinition> = {
  contact: {
    title: "Contact Us",
    emailName: "Contact Us",
    plain: true,
    submitLabel: "Submit",
    successMessage: "Thank you for contacting us! We will get back to you within 48 hours.",
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "phone", label: "Phone Number", type: "tel", required: true },
      { name: "location", label: "Location", type: "text", required: true },
      { name: "company", label: "Brand / Company Name", type: "text", required: true },
      { name: "claims", label: "Desired Claims", type: "textarea", required: true },
      turnaround,
      { name: "info", label: "Additional Info", type: "textarea" },
    ],
  },
  brochure: {
    title: "Download Brochure",
    emailName: "Brochure Download",
    submitLabel: "Submit",
    successMessage: "Thank you! Your brochure download will start now.",
    redirectToBrochure: true,
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "phone", label: "Phone Number", type: "tel", required: true },
      { name: "location", label: "Location", type: "text", required: true },
      { name: "company", label: "Brand / Company Name", type: "text", required: true },
      { name: "website", label: "Website Link", type: "text" },
      { name: "claims", label: "Desired Claims", type: "textarea", required: true },
      { name: "productDetails", label: "Product Details", type: "text" },
      { name: "samples", label: "Number of Samples", type: "text" },
      turnaround,
      { name: "info", label: "Additional Info", type: "textarea" },
    ],
  },
  volunteer: {
    title: "Contact Us",
    emailName: "Volunteer Opportunity",
    submitLabel: "Submit",
    successMessage: "Thank you for your submission",
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "phone", label: "Contact Number", type: "tel", required: true },
      { name: "email", label: "Email", type: "email" },
    ],
  },
  pledge: {
    title: "Pledge With Us",
    emailName: "Pledge With Us",
    submitLabel: "Submit",
    successMessage:
      "Thank you for taking the pledge! Please email your videos to info@mascotspincontrol.in.",
    fields: [
      { name: "name", label: "Name", type: "text" },
      { name: "phone", label: "Phone Number", type: "tel", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "company", label: "Company", type: "text" },
      { name: "message", label: "Message", type: "textarea" },
    ],
  },
  clients: {
    title: "Get in touch",
    emailName: "Clients Enquiry",
    submitLabel: "Submit",
    successMessage: "Thank you for your submission",
    fields: [
      { name: "name", label: "Name", type: "text" },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "phone", label: "Phone Number", type: "tel" },
    ],
  },
};
