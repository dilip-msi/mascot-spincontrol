import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchBrowser } from "@/components/search/search-browser";
import { section, visuallyHidden } from "@/components/ui/styles";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Search" };

/**
 * Static page: the results are worked out in the browser from /search.json, so
 * search works on Cloudflare's free static hosting. Live shows no title here.
 */
export default function SearchPage() {
  return (
    <section className={cn(section, "pt-0 pb-8 md:pt-0 md:pb-[72px]")}>
      <h1 className={visuallyHidden}>Search</h1>
      <Suspense>
        <SearchBrowser />
      </Suspense>
    </section>
  );
}
