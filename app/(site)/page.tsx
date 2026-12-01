import type { Metadata } from "next";
import { Sections } from "@/components/sections";
import { getHomepage, getSettings } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [home, settings] = await Promise.all([getHomepage(), getSettings()]);
  const title = home?.seo.title || settings?.siteName || "Mascot Spincontrol";
  const metadata = await pageMetadata({ path: "/", title, description: home?.seo.description });
  // The homepage title is shown as-is ("Mascot Spincontrol"), without the site-name suffix.
  return { ...metadata, title: { absolute: title } };
}

export default async function HomePage() {
  const home = await getHomepage();
  return <Sections blocks={home?.sections} />;
}
