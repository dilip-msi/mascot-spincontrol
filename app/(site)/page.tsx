import type { Metadata } from "next";
import { Sections } from "@/components/sections";
import { JsonLd } from "@/components/seo/json-ld";
import { getFooter, getHeader, getHomepage, getSettings } from "@/lib/content";
import { organizationJsonLd, pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [home, settings] = await Promise.all([getHomepage(), getSettings()]);
  const title = home?.seo.title || settings?.siteName || "Mascot Spincontrol";
  const metadata = await pageMetadata({ path: "/", title, description: home?.seo.description });
  // The homepage title is shown as-is ("Mascot Spincontrol"), without the site-name suffix.
  return { ...metadata, title: { absolute: title } };
}

export default async function HomePage() {
  const [home, settings, header, footer] = await Promise.all([getHomepage(), getSettings(), getHeader(), getFooter()]);
  const organization = organizationJsonLd({
    name: settings?.siteName || "Mascot Spincontrol India Pvt Ltd",
    logo: header?.logo,
    sameAs: (footer?.social ?? []).map((s) => s.url).filter((url): url is string => Boolean(url)),
  });
  return (
    <>
      <JsonLd data={organization} />
      <Sections blocks={home?.sections} />
    </>
  );
}
