import { collection, fields } from "@keystatic/core";
import { imageField, seo } from "../fields";

export const blogs = collection({
  label: "Blog categories",
  slugField: "title",
  path: "content/blogs/*",
  format: { data: "yaml" },
  schema: {
    title: fields.slug({
      name: { label: "Title", validation: { isRequired: true } },
      slug: { label: "URL handle", description: "Used in the address: /blogs/<handle>" },
    }),
    bannerImage: imageField("Banner image", "banners"),
    bannerTitle: fields.text({ label: "Title on the banner", defaultValue: "Blogs" }),
    seo,
  },
});
