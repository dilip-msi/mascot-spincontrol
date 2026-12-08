import type { MetadataRoute } from "next";
import { getSitemapPaths } from "@/lib/content";
import { siteUrl } from "@/lib/seo";

/**
 * /sitemap.xml: every public page, built with the site (a CMS save rebuilds it).
 * Submit https://mascotspincontrol.in/sitemap.xml in Google Search Console.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return (await getSitemapPaths()).map(({ path, lastModified }) => ({
    url: `${siteUrl}${path}`,
    ...(lastModified ? { lastModified } : {}),
  }));
}
