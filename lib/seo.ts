import type { Metadata } from "next";
import { getSettings } from "@/lib/content";

/**
 * Search and social-sharing tags for a page, matching what the live Shopify
 * theme outputs: canonical URL, og:url/title/type, the share image (the page's
 * own image, else the site-wide one from Settings) and a Twitter summary card.
 *
 * Page titles get the " | Mascot Spincontrol …" suffix from the layout template;
 * the og/twitter titles stay plain ("Contact"), as on the live site.
 */
export async function pageMetadata({
  path,
  title,
  description,
  image,
  type = "website",
  publishedTime,
}: {
  path: string;
  title: string;
  description?: string | null;
  image?: string | null;
  type?: "website" | "article";
  publishedTime?: string | null;
}): Promise<Metadata> {
  const settings = await getSettings();
  const shareImage = image || settings?.shareImage || undefined;
  const metadata: Metadata = {
    title,
    alternates: { canonical: path },
    openGraph: {
      type,
      url: path,
      title,
      siteName: settings?.siteName || undefined,
      images: shareImage ? [shareImage] : undefined,
      ...(type === "article" && publishedTime ? { publishedTime } : {}),
    },
    twitter: { card: "summary", title },
  };
  if (description) {
    metadata.description = description;
    metadata.openGraph!.description = description;
    metadata.twitter!.description = description;
  }
  return metadata;
}
