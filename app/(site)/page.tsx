import type { Metadata } from "next";
import { Sections } from "@/components/sections";
import { getHomepage } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const home = await getHomepage();
  // Only set keys that have values; an explicit `undefined` would replace the
  // layout's default title/description instead of falling back to it.
  const metadata: Metadata = {};
  if (home?.seo.title) metadata.title = { absolute: home.seo.title };
  if (home?.seo.description) metadata.description = home.seo.description;
  return metadata;
}

export default async function HomePage() {
  const home = await getHomepage();
  return <Sections blocks={home?.sections} />;
}
