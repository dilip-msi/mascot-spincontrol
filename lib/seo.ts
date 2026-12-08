import type { Metadata } from "next";
import { getSettings } from "@/lib/content";

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://mascotspincontrol.in").replace(/\/$/, "");

/** Test deployments (Vercel) are kept out of Google so they never compete with the real site. */
export const isTestDeployment = Boolean(process.env.VERCEL);

/**
 * Search and social-sharing tags for a page, matching what the live Shopify
 * theme outputs: canonical URL, og:url/title/type, the share image (the page's
 * own image, else the site-wide one from Settings) and a Twitter summary card.
 *
 * Page titles get the " | Mascot Spincontrol …" suffix from the layout template;
 * the og/twitter titles stay plain ("Contact"), as on the live site.
 *
 * Like Shopify, a page without its own description has no meta description,
 * but its social-share text falls back to Site settings → default description.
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
  if (description) metadata.description = description;
  const shareDescription = description || settings?.defaultSeo.description;
  if (shareDescription) {
    metadata.openGraph!.description = shareDescription;
    metadata.twitter!.description = shareDescription;
  }
  return metadata;
}

// ---------------------------------------------------------------------------
// Structured data (JSON-LD), rendered with <JsonLd>
// ---------------------------------------------------------------------------

const absolute = (path: string) => (path.startsWith("http") ? path : `${siteUrl}${path}`);

/** Home › … › current page. Google can show this trail instead of the raw URL. */
export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "/" }, ...items].map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absolute(item.path),
    })),
  };
}

/** The company: name, logo and social profiles (homepage only, as Google recommends). */
export function organizationJsonLd({ name, logo, sameAs }: { name: string; logo?: string | null; sameAs: string[] }) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name,
    url: `${siteUrl}/`,
    ...(logo ? { logo: absolute(logo) } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function articleJsonLd(article: {
  path: string;
  title: string;
  image?: string | null;
  publishedAt?: string | null;
  author?: string | null;
  publisher: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    mainEntityOfPage: absolute(article.path),
    ...(article.image ? { image: [absolute(article.image)] } : {}),
    ...(article.publishedAt ? { datePublished: article.publishedAt } : {}),
    ...(article.author ? { author: { "@type": "Person", name: article.author } } : {}),
    publisher: { "@type": "Organization", name: article.publisher },
  };
}
