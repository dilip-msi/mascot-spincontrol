import { singleton, fields } from "@keystatic/core";
import { imageField, seo } from "../fields";

export const settings = singleton({
  label: "Site settings",
  path: "content/singletons/settings",
  format: { data: "yaml" },
  schema: {
    siteName: fields.text({ label: "Site name", defaultValue: "Mascot Spincontrol India Pvt Ltd" }),
    defaultSeo: seo,
    shareImage: imageField("Default social share image", "brand"),
    brochureFile: fields.file({
      label: "Brochure PDF",
      description: "Visitors are sent to this file after submitting the brochure form. Upload a new PDF to replace it.",
      directory: "public/files",
      publicPath: "/files/",
    }),
    analytics: fields.object(
      {
        gtmId: fields.text({ label: "Google Tag Manager ID (GTM-…)" }),
        clarityId: fields.text({ label: "Microsoft Clarity project ID" }),
        linkedinPartnerId: fields.text({ label: "LinkedIn Insight partner ID" }),
      },
      { label: "Analytics" },
    ),
  },
});
