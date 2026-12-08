import { collection, fields } from "@keystatic/core";
import { richText } from "../fields";

/**
 * Job openings, shown on /pages/careers (the "Job openings" section) and each at
 * /careers/<handle> with an application form. Replaces the CareerHire app.
 */
export const jobs = collection({
  label: "Jobs (careers)",
  slugField: "title",
  path: "content/jobs/*",
  format: { contentField: "description" },
  entryLayout: "content",
  columns: ["title", "postedAt", "open"],
  schema: {
    title: fields.slug({
      name: { label: "Job title", validation: { isRequired: true } },
      slug: { label: "URL handle", description: "Used in the address: /careers/<handle>" },
    }),
    open: fields.checkbox({
      label: "Accepting applications",
      description: "Untick to take the job off the Careers page without deleting it.",
      defaultValue: true,
    }),
    company: fields.text({ label: "Company", defaultValue: "Mascot Spincontrol India Pvt Ltd" }),
    location: fields.text({ label: "Location", defaultValue: "MUMBAI, Maharashtra" }),
    category: fields.text({ label: "Category", description: "e.g. Hospitality, Clinical Research, Sales" }),
    employmentType: fields.select({
      label: "Job type",
      options: [
        { label: "Full-Time", value: "Full-Time" },
        { label: "Part-Time", value: "Part-Time" },
        { label: "Contract", value: "Contract" },
        { label: "Internship", value: "Internship" },
        { label: "Temporary", value: "Temporary" },
      ],
      defaultValue: "Full-Time",
    }),
    salary: fields.text({ label: "Salary (optional)", description: "Shown in the job list when filled in." }),
    postedAt: fields.date({ label: "Posted on", validation: { isRequired: true } }),
    description: richText("Description", "jobs"),
  },
});
