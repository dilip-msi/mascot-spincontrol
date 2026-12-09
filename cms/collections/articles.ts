import { collection, fields } from "@keystatic/core";
import { imageField, richText, seo } from "../fields";

export const articles = collection({
  label: "Blog posts",
  slugField: "title",
  path: "content/articles/*",
  format: { contentField: "body" },
  entryLayout: "content",
  columns: ["title", "publishedAt", "published"],
  schema: {
    title: fields.slug({
      name: { label: "Title", validation: { isRequired: true } },
      slug: { label: "URL handle", description: "Used in the address: /blogs/<blog>/<handle>" },
    }),
    blog: fields.relationship({
      label: "Blog category",
      description: "Which blog page lists this post (Skin, Hair, FAQ…). Its address is /blogs/<category>/<handle>.",
      collection: "blogs",
      validation: { isRequired: true },
    }),
    publishedAt: fields.date({ label: "Published on", validation: { isRequired: true } }),
    author: fields.text({ label: "Author" }),
    image: imageField("Featured image", "articles"),
    excerpt: fields.text({ label: "Excerpt", multiline: true }),
    body: richText("Content", "articles"),
    tags: fields.array(fields.text({ label: "Tag" }), {
      label: "Tags",
      itemLabel: (p) => p.value,
    }),
    published: fields.checkbox({ label: "Visible on the website", defaultValue: true }),
    seo,
  },
});
