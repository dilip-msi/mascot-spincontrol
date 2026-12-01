import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// All content is prerendered at build time (a CMS save triggers a rebuild), so
// pages are served from Workers static assets. No R2/KV storage is needed,
// which keeps hosting on Cloudflare's free plan.
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});
