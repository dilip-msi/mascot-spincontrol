"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import type { SearchEntry } from "@/lib/content";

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
        className="search-form"
        onSubmit={(e) => {
          e.preventDefault();
          router.push(`/search?q=${encodeURIComponent(draft.trim())}`);
        }}
      >
        <label htmlFor="search-q" className="visually-hidden">
          Search
        </label>
        <input id="search-q" type="search" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Search…" autoFocus />
        <button type="submit" className="button">
          Search
        </button>
      </form>

      {q ? (
        <p style={{ textAlign: "center", marginBottom: 32 }} role="status">
          {results.length} {results.length === 1 ? "result" : "results"} for &ldquo;{q}&rdquo;
        </p>
      ) : null}

      <div className="card-grid">
        {results.map((r) => (
          <Link key={r.href} href={r.href} className="service-card">
            <div className="service-card__media">
              {r.image ? (
                // eslint-disable-next-line @next/next/no-img-element -- images are pre-sized at import
                <img src={r.image} alt="" loading="lazy" />
              ) : null}
            </div>
            <span className="search-result-type">{typeLabel[r.type]}</span>
            <h2 className="service-card__title" style={{ marginTop: 4 }}>
              {r.title}
            </h2>
          </Link>
        ))}
      </div>
    </>
  );
}
