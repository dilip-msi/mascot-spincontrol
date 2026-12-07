import { config } from "@keystatic/core";
import { articles } from "./cms/collections/articles";
import { blogs } from "./cms/collections/blogs";
import { collections } from "./cms/collections/collections";
import { jobs } from "./cms/collections/jobs";
import { pages } from "./cms/collections/pages";
import { services } from "./cms/collections/services";
import { announcement } from "./cms/singletons/announcement";
import { footer } from "./cms/singletons/footer";
import { header } from "./cms/singletons/header";
import { homepage } from "./cms/singletons/homepage";
import { settings } from "./cms/singletons/settings";

/**
 * Content model for the Mascot Spincontrol website (the CMS at /keystatic).
 *
 * Mirrors the Shopify store it replaces so the export can be imported 1:1:
 *   Shopify "products"    -> services     (/products/[handle])
 *   Shopify "collections" -> collections  (/collections/[handle])
 *   Shopify "pages"       -> pages        (/pages/[handle])
 *   Shopify "blogs"       -> blogs        (/blogs/[blog])
 *   Shopify "articles"    -> articles     (/blogs/[blog]/[article])
 *
 * Each content type lives in its own file under cms/; page-section blocks are
 * in cms/blocks.ts and shared field helpers in cms/fields.ts.
 *
 * Storage: local files while developing; Keystatic Cloud (free for up to 3
 * editors) in production, where each save is committed to the GitHub repo and
 * Cloudflare rebuilds the site.
 */

const storage =
  process.env.NEXT_PUBLIC_KEYSTATIC_STORAGE === "cloud"
    ? ({ kind: "cloud" } as const)
    : ({ kind: "local" } as const);

const cloudProject = process.env.NEXT_PUBLIC_KEYSTATIC_CLOUD_PROJECT;

export default config({
  storage,
  ...(cloudProject ? { cloud: { project: cloudProject } } : {}),
  ui: {
    brand: { name: "Mascot Spincontrol" },
    navigation: {
      Catalogue: ["services", "collections"],
      Content: ["pages", "blogs", "articles"],
      Careers: ["jobs"],
      "Site design": ["homepage", "header", "footer", "announcement", "settings"],
    },
  },
   cloud: {
    project: 'mascot/mascot-spincontrol',
  },
  collections: { services, collections, pages, blogs, articles, jobs },
  singletons: { homepage, header, footer, announcement, settings },
});
