import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchResults } from "@/components/search/search-results";
import { container, pageTitle, section } from "@/components/ui/styles";
import { getSearchIndex } from "@/lib/content";

export const metadata: Metadata = { title: "Search" };

/**
 * Static page: the search index is embedded at build time and filtered in the
 * browser, so search works on Cloudflare's free static hosting.
 */
export default async function SearchPage() {
  const index = await getSearchIndex();
  return (
    <section className={section}>
      <div className={container}>
        <h1 className={pageTitle}>Search</h1>
        <Suspense>
          <SearchResults index={index} />
        </Suspense>
      </div>
    </section>
  );
}
