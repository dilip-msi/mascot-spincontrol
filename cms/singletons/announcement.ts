import { singleton, fields } from "@keystatic/core";

export const announcement = singleton({
  label: "Announcement bar",
  path: "content/singletons/announcement",
  format: { data: "yaml" },
  schema: {
    enabled: fields.checkbox({ label: "Show the announcement bar", defaultValue: true }),
    homeOnly: fields.checkbox({ label: "Only on the homepage", defaultValue: true }),
    text: fields.text({ label: "Text", multiline: true }),
    href: fields.text({ label: "Link (optional)" }),
  },
});
