"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import type { SearchEntry } from "@/lib/content";
import { cn } from "@/lib/cn";
import { button, cardGrid, visuallyHidden } from "@/components/ui/styles";
import { serviceCardStyles } from "@/components/cards/service-card";

const typeLabel = { service: "Service", page: "Page", article: "Blog post" } as const;

export function SearchResults({ index }: { index: SearchEntry[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const q = params.get("q") ?? "";
  const [draft, setDraft] = useState(q);

  const results = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (terms.length === 0) return [];
    return index.filter((e) => {
      const hay = `${e.title} ${e.text}`.toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
  }, [index, q]);

  return (
    <>
      <form
        role="search"
        className="mx-auto mb-12 flex max-w-[600px] gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          router.push(`/search?q=${encodeURIComponent(draft.trim())}`);
        }}
      >
        <label htmlFor="search-q" className={visuallyHidden}>
          Search
        </label>
        <input
          id="search-q"
          type="search"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Search…"
          autoFocus
          className="h-[45px] flex-1 rounded-[2px] border border-[#ccc] px-3"
        />
        <button type="submit" className={button}>
          Search
        </button>
      </form>

      {q ? (
        <p className="mb-8 text-center" role="status">
          {results.length} {results.length === 1 ? "result" : "results"} for &ldquo;{q}&rdquo;
        </p>
      ) : null}

      <div className={cardGrid}>
        {results.map((r) => (
          <Link key={r.href} href={r.href} className={serviceCardStyles.card}>
            <div className={serviceCardStyles.media}>
              {r.image ? (
                // eslint-disable-next-line @next/next/no-img-element -- images are pre-sized at import
                <img src={r.image} alt="" loading="lazy" className={serviceCardStyles.image} />
              ) : null}
            </div>
            <span className="text-[12px] tracking-[1px] text-[#6b6b6b] uppercase">{typeLabel[r.type]}</span>
            <h2 className={cn(serviceCardStyles.title, "mt-1")}>
              {r.title}
            </h2>
          </Link>
        ))}
      </div>
    </>
  );
}
