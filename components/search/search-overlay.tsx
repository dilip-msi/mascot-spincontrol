"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { serviceCardStyles } from "@/components/cards/service-card";
import { CloseIcon, SearchIcon } from "@/components/ui/icons";
import {
  OPEN_SEARCH_EVENT,
  loadSearchIndex,
  searchEntries,
  searchHref,
  trackSearch,
  type SearchEntry,
  type SearchType,
} from "@/lib/search";

/*
 * The header search, rebuilt from the live theme (Blockshop predictive search):
 * the icon opens a full-screen white panel with a "Search store" box; typing
 * lists matching tests (3 across, 2 on phones) with blog posts and collections
 * beside them, each with "View all". Enter shows every matching test on
 * /search. Without JavaScript the icon is a plain link to /search.
 */

/** How many of each kind the panel lists (live: 6 tests, a few of the rest). */
const LIMITS: Record<SearchType, number> = { product: 6, article: 4, collection: 4 };

const groupHeading = "font-heading text-[20px] leading-[26.67px] tracking-[0.5px]";
const smallLink = "text-[13px] leading-[13px] tracking-[1px] uppercase underline underline-offset-[5px]";

export function SearchButton() {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(OPEN_SEARCH_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_SEARCH_EVENT, onOpen);
  }, []);

  return (
    <>
      <a
        href="/search"
        aria-label="Search"
        aria-haspopup="dialog"
        onClick={(e) => {
          e.preventDefault();
          setOpen(true);
        }}
      >
        <SearchIcon className="size-[22px]" />
      </a>
      {open ? <SearchPanel onClose={close} /> : null}
    </>
  );
}

function SearchPanel({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState<SearchEntry[] | null>(null);

  // Load the index, focus the box, lock the page behind, Esc closes.
  useEffect(() => {
    let live = true;
    loadSearchIndex().then((entries) => live && setIndex(entries));
    input.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      live = false;
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const q = query.trim();
  const results = index && q ? searchEntries(index, q) : [];
  const of = (type: SearchType) => results.filter((r) => r.type === type);
  const products = of("product");
  const side = (["article", "collection"] as const).map((type) => ({ type, items: of(type) }));

  // Choosing a result straight from the box counts as a search (Enter is counted on /search).
  const picked = () => {
    trackSearch(q, results.length, "search_box");
    onClose();
  };

  const go = (href: string) => {
    onClose();
    router.push(href);
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="Search" className="fixed inset-0 z-200 overflow-y-auto bg-white">
      <form
        role="search"
        className="mt-4 flex h-[50px] items-center gap-4 px-4 md:px-8"
        onSubmit={(e) => {
          e.preventDefault();
          if (q) go(searchHref(q));
        }}
      >
        <input
          ref={input}
          type="search"
          name="q"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search store"
          aria-label="Search store"
          autoComplete="off"
          className="h-full min-w-0 flex-1 bg-transparent font-body text-[22px] leading-[45px] outline-none placeholder:text-[#6b6b6b] [&::-webkit-search-cancel-button]:hidden"
        />
        <button type="button" aria-label="Close search" className="cursor-pointer p-1" onClick={picked}>
          <CloseIcon width={24} height={24} />
        </button>
      </form>

      {q && index ? (
        results.length === 0 ? (
          <p className="px-4 pt-[27px] text-[16px] leading-[24px] md:px-8">
            No results found for &ldquo;{q}&rdquo;.
          </p>
        ) : (
          <div className="grid gap-8 px-0 pb-12 md:grid-cols-[minmax(0,1fr)_300px] md:px-4">
            {products.length > 0 ? (
              <section>
                <GroupHeading
                  title={`Products (${products.length})`}
                  links={[
                    { label: "Refine", href: searchHref(q) },
                    { label: "View all", href: searchHref(q) },
                  ]}
                  onGo={go}
                />
                <ul className="mt-7 grid list-none grid-cols-2 gap-x-4 gap-y-7 px-4 md:grid-cols-3 md:gap-x-8">
                  {products.slice(0, LIMITS.product).map((r) => (
                    <li key={r.href}>
                      <Link href={r.href} className={serviceCardStyles.card} onClick={picked}>
                        <div className={serviceCardStyles.media}>
                          {r.image ? (
                            // eslint-disable-next-line @next/next/no-img-element -- images are pre-sized at import
                            <img src={r.image} alt="" loading="lazy" className={serviceCardStyles.image} />
                          ) : null}
                        </div>
                        <p className="mt-[11px] text-[15px] leading-[22.5px] md:text-[16px] md:leading-[24px]">{r.title}</p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : (
              <div className="hidden md:block" />
            )}
            <div className="flex flex-col gap-[17px]">
              {side
                .filter((g) => g.items.length > 0)
                .map((g) => (
                  <section key={g.type}>
                    <GroupHeading
                      title={`${groupTitle[g.type]} (${g.items.length})`}
                      links={[{ label: "View all", href: searchHref(q, g.type) }]}
                      onGo={go}
                    />
                    <ul className="mt-7 flex list-none flex-col gap-[18px] px-4">
                      {g.items.slice(0, LIMITS[g.type]).map((r) => (
                        <li key={r.href}>
                          <Link href={r.href} className="text-[15px] leading-[22.5px] md:text-[16px] md:leading-[24px]" onClick={picked}>
                            {r.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
            </div>
          </div>
        )
      ) : null}
    </div>
  );
}

const groupTitle: Record<Exclude<SearchType, "product">, string> = {
  article: "Blog",
  collection: "Collections",
};

function GroupHeading({
  title,
  links,
  onGo,
}: {
  title: string;
  links: { label: string; href: string }[];
  onGo: (href: string) => void;
}): ReactNode {
  return (
    <div className="flex items-end justify-between gap-4 border-b border-hairline px-4 pt-[27px] pb-4">
      <h2 className={groupHeading}>{title}</h2>
      <div className="flex shrink-0 gap-4 pb-[3px]">
        {links.map((l) => (
          <a
            key={l.label}
            href={l.href}
            className={smallLink}
            onClick={(e) => {
              e.preventDefault();
              onGo(l.href);
            }}
          >
            {l.label}
          </a>
        ))}
      </div>
    </div>
  );
}
