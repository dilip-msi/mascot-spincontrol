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
    brochureUrl: fields.text({
      label: "Brochure PDF link",
      description: "Where visitors are sent after submitting the brochure form.",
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
