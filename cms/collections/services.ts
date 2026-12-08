import { collection, fields } from "@keystatic/core";
import { imageField, richText, seo } from "../fields";

export const services = collection({
  label: "Services (products)",
  slugField: "title",
  path: "content/services/*",
  format: { contentField: "body" },
  entryLayout: "content",
  columns: ["title", "published"],
  schema: {
    title: fields.slug({
      name: { label: "Title", validation: { isRequired: true } },
      slug: { label: "URL handle", description: "Used in the address: /products/<handle>" },
    }),
    images: fields.array(imageField("Image", "services"), { label: "Images" }),
    summary: fields.text({ label: "Short summary", multiline: true }),
    body: richText("Description", "services"),
    tags: fields.array(fields.text({ label: "Tag" }), {
      label: "Tags",
      itemLabel: (p) => p.value,
    }),
    published: fields.checkbox({ label: "Visible on the website", defaultValue: true }),
    seo,
  },
});
