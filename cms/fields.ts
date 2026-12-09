import { fields } from "@keystatic/core";

/** Field helpers shared by the collections, singletons and section blocks. */

export const imageField = (label: string, folder: string) =>
  fields.image({
    label,
    directory: `public/images/${folder}`,
    publicPath: `/images/${folder}/`,
  });

export const richText = (label: string, folder: string) =>
  fields.markdoc({
    label,
    options: {
      image: {
        directory: `public/images/${folder}`,
        publicPath: `/images/${folder}/`,
      },
    },
  });

export const seo = fields.object(
  {
    title: fields.text({
      label: "SEO title",
      description: "Optional. Shown in Google and the browser tab. Leave empty to use the title above (recommended).",
    }),
    description: fields.text({
      label: "SEO description",
      multiline: true,
      description:
        "Optional. Shown under the title in Google results (about 155 characters). Leave empty and the website uses the first lines of the text automatically; write one only to choose your own wording.",
    }),
  },
  { label: "Search engine listing" },
);

export const link = fields.object(
  {
    label: fields.text({ label: "Label", validation: { isRequired: true } }),
    href: fields.text({
      label: "Link",
      description: "A path like /pages/about-us or a full URL like https://…",
      validation: { isRequired: true },
    }),
  },
  { label: "Link", layout: [6, 6] },
);

export const background = fields.select({
  label: "Background",
  options: [
    { label: "White", value: "white" },
    { label: "Light grey", value: "light" },
  ],
  defaultValue: "white",
});

export const buttonFields = {
  buttonLabel: fields.text({ label: "Button label" }),
  buttonLink: fields.text({ label: "Button link" }),
};
