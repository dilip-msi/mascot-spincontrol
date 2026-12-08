import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  // Cache Components ("use cache") is deliberately OFF: the Cloudflare adapter
  // cannot yet serve its cache from free static assets (requests hang with
  // "Composable cache is not supported in static assets incremental cache").
  // Pages use classic static generation instead (generateStaticParams +
  // dynamicParams = false). Revisit when opennextjs-cloudflare supports it:
  // https://github.com/opennextjs/opennextjs-cloudflare/pull/1318
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  experimental: {
    // Styled 404 for unmatched URLs: needed because the site and the CMS admin
    // have separate root layouts (app/global-not-found.tsx).
    globalNotFound: true,
    // Job applications carry a resume file (up to 5 MB, checked in the action).
    serverActions: {
      bodySizeLimit: "6mb",
    },
  },
  images: {
    // Cloudflare's image-resizing binding is billed beyond its free allowance;
    // images are served as uploaded (sized correctly when imported).
    unoptimized: true,
  },
  async redirects() {
    // Shopify-only URLs that have no equivalent on the new site.
    return [
      { source: "/cart", destination: "/pages/contact", permanent: true },
      { source: "/cart/:path*", destination: "/pages/contact", permanent: true },
      { source: "/checkout", destination: "/pages/contact", permanent: true },
      { source: "/checkouts/:path*", destination: "/pages/contact", permanent: true },
      { source: "/account", destination: "/", permanent: true },
      { source: "/account/:path*", destination: "/", permanent: true },
      { source: "/collections", destination: "/pages/product-testing", permanent: true },
      { source: "/collections/all", destination: "/pages/product-testing", permanent: true },
      { source: "/blogs", destination: "/blogs/latest-posts", permanent: true },
      // CareerHire app pages (/a/careers…) now live at /pages/careers and /careers/<job>.
      { source: "/a/careers/jobs/104569", destination: "/careers/consultant-dermatologist", permanent: true },
      { source: "/a/careers/jobs/104569/:path*", destination: "/careers/consultant-dermatologist", permanent: true },
      { source: "/a/careers", destination: "/pages/careers", permanent: true },
      { source: "/a/careers/:path*", destination: "/pages/careers", permanent: true },
      // Copied from Shopify admin → Content → Menus → URL redirects. The two product targets
      // there are drafts (404 on live), so they point at the active versions instead.
      { source: "/pages/what-do-we-do", destination: "/pages/what-we-do", permanent: true },
      { source: "/pages/brochure-form", destination: "/pages/brochure", permanent: true },
      { source: "/pages/our-campaign", destination: "/pages/pledge-with-us", permanent: true },
      { source: "/pages/volunteer-opportunities", destination: "/pages/volunteer-opportunity", permanent: true },
      { source: "/blogs/news", destination: "/blogs/latest-posts", permanent: true },
      { source: "/blogs/news/:path*", destination: "/blogs/latest-posts", permanent: true },
      // Turnkey Advice was removed: old links and search results land on the homepage.
      { source: "/pages/turnkey-advise", destination: "/", permanent: true },
      { source: "/pages/turnkey-advise-text", destination: "/", permanent: true },
      { source: "/collections/best-sellers", destination: "/collections/product-testing", permanent: true },
      { source: "/products/open-patch-test-8-days", destination: "/products/opthalmologically-tested-can-vary-depending-on-product", permanent: true },
      { source: "/products/closed-patch-test-8-days", destination: "/products/hripthuman-repeat-insult-patch-test-41-days", permanent: true },
    ];
  },
};

export default nextConfig;

// Gives `next dev` access to Cloudflare bindings (env vars, etc.).
initOpenNextCloudflareForDev();
