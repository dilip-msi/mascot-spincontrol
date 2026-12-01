import { singleton, fields } from "@keystatic/core";
import { imageField, link } from "../fields";

export const header = singleton({
  label: "Header & menu",
  path: "content/singletons/header",
  format: { data: "yaml" },
  schema: {
    logo: imageField("Logo", "brand"),
    logoAlt: fields.text({ label: "Logo description", defaultValue: "Mascot Spincontrol India Pvt Ltd" }),
    logoWidth: fields.integer({ label: "Logo width on desktop (px)", defaultValue: 163 }),
    menu: fields.array(
      fields.object({
        label: fields.text({ label: "Label", validation: { isRequired: true } }),
        href: fields.text({ label: "Link (leave empty for a dropdown-only item)" }),
        children: fields.array(link, {
          label: "Dropdown items",
          itemLabel: (p) => p.fields.label.value,
        }),
      }),
      { label: "Main menu", itemLabel: (p) => p.fields.label.value },
    ),
  },
});
