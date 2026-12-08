import { collection, fields } from "@keystatic/core";
import { sections } from "../blocks";
import { richText, seo } from "../fields";

export const pages = collection({
  label: "Pages",
  slugField: "title",
  path: "content/pages/*",
  format: { contentField: "body" },
  entryLayout: "content",
  columns: ["title", "published"],
  schema: {
    title: fields.slug({
      name: { label: "Title", validation: { isRequired: true } },
      slug: { label: "URL handle", description: "Used in the address: /pages/<handle>" },
    }),
    showTitle: fields.checkbox({ label: "Show the title at the top of the page", defaultValue: true }),
    breadcrumbParent: fields.object(
      {
        label: fields.text({ label: "Label (e.g. Claims)" }),
        href: fields.text({ label: "Link (optional)" }),
      },
      { label: "Breadcrumb parent (optional)", layout: [6, 6] },
    ),
    sectionsPosition: fields.select({
      label: "Where the sections go",
      options: [
        { label: "After the text", value: "after" },
        { label: "Before the title (e.g. a hero banner)", value: "before" },
      ],
      defaultValue: "after",
    }),
    body: richText("Content", "pages"),
    sections,
    published: fields.checkbox({ label: "Visible on the website", defaultValue: true }),
    seo,
  },
});
