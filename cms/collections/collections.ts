import { collection, fields } from "@keystatic/core";
import { imageField, richText, seo } from "../fields";

export const collections = collection({
  label: "Collections",
  slugField: "title",
  path: "content/collections/*",
  format: { contentField: "description" },
  columns: ["title", "published"],
  schema: {
    title: fields.slug({
      name: { label: "Title", validation: { isRequired: true } },
      slug: { label: "URL handle", description: "Used in the address: /collections/<handle>" },
    }),
    image: imageField("Image", "collections"),
    tileImage: imageField("Picture on the Collections page (/collections)", "collections"),
    description: richText("Description", "collections"),
    services: fields.multiRelationship({
      label: "Services in this collection",
      description: "Shown in this order.",
      collection: "services",
    }),
    published: fields.checkbox({ label: "Visible on the website", defaultValue: true }),
    seo,
  },
});
