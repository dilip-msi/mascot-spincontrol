import type { MetadataRoute } from "next";
import { isTestDeployment, siteUrl } from "@/lib/seo";

/** /robots.txt. Test deployments (Vercel) block all crawlers; the real site points them to the sitemap. */
export default function robots(): MetadataRoute.Robots {
  if (isTestDeployment) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/keystatic", "/api/", "/search"] },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
