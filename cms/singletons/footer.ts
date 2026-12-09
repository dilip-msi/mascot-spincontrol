import { singleton, fields } from "@keystatic/core";
import { link } from "../fields";

export const footer = singleton({
  label: "Footer",
  path: "content/singletons/footer",
  format: { data: "yaml" },
  schema: {
    columns: fields.array(
      fields.object({
        heading: fields.text({ label: "Heading" }),
        boldText: fields.text({ label: "Bold text (optional)", multiline: true }),
        text: fields.text({ label: "Text (optional)", multiline: true }),
        links: fields.array(link, { label: "Links", itemLabel: (p) => p.fields.label.value }),
        showSocial: fields.checkbox({ label: "Show social icons in this column", defaultValue: false }),
      }),
      { label: "Columns", itemLabel: (p) => p.fields.heading.value || "Column" },
    ),
    social: fields.array(
      fields.object({
        platform: fields.select({
          label: "Platform",
          options: [
            { label: "Facebook", value: "facebook" },
            { label: "Instagram", value: "instagram" },
            { label: "LinkedIn", value: "linkedin" },
            { label: "YouTube", value: "youtube" },
            { label: "X / Twitter", value: "x" },
          ],
          defaultValue: "linkedin",
        }),
        url: fields.url({ label: "URL" }),
      }),
      { label: "Social links", itemLabel: (p) => p.fields.platform.value },
    ),
    bottomText: fields.text({
      label: "Bottom line (optional)",
      description: "Small centred line at the very bottom, e.g. a copyright notice. The row keeps its space when empty.",
    }),
    whatsappNumber: fields.text({
      label: "WhatsApp number for the floating chat button",
      description: "International format without + or spaces, e.g. 918291013030. Leave empty to hide.",
    }),
    whatsappMessage: fields.text({
      label: "WhatsApp starting message (optional)",
      description: "Typed into the chat for the visitor when WhatsApp opens, e.g. \"Hi Mascot Spincontrol\".",
    }),
  },
});
