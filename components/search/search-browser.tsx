"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { serviceCardStyles } from "@/components/cards/service-card";
import {
  Choice,
  GridIcon,
  LAYOUT_KEY,
  LayoutButton,
  PER_PAGE,
  PageArrow,
  PanelSection,
  notify,
  pill,
  subscribe,
  toolbarButton,
} from "@/components/collection/collection-browser";
import { ChevronLeft, ChevronRight, CloseIcon, SearchIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { loadSearchIndex, openSearch, searchEntries, trackSearch, type SearchEntry, type SearchType } from "@/lib/search";

/*
 * The /search results, rebuilt from the live theme: a SORT BY · REFINE pill with
 * "13 results for "spf"", the 2-up / 4-up toggle, a "Sort by: Relevance ×" chip
 * with CLEAR ALL, the results grid (16 a page) and SEARCH AGAIN, which reopens
 * the search box. The address holds the query (?q=…&type=product&sort_by=…&page=…).
 */

type Sort = "relevance" | "title-ascending" | "title-descending";
const sortOptions: { value: Sort; label: string }[] = [
  { value: "relevance", label: "Relevance" },
  { value: "title-ascending", label: "Alphabetically, A-Z" },
  { value: "title-descending", label: "Alphabetically, Z-A" },
];
const types: SearchType[] = ["product", "collection", "article"];
const typeLabel: Record<SearchType, string> = { product: "Test", collection: "Collection", article: "Blog post" };

type Panel = "sort" | "refine";

export function SearchBrowser() {
  const params = useSearchParams();
  const q = (params.get("q") ?? "").trim();
  const typeParam = params.get("type");
  const type = types.includes(typeParam as SearchType) ? (typeParam as SearchType) : null;
  const sortParam = params.get("sort_by");
  const sort = (sortOptions.some((o) => o.value === sortParam) ? sortParam : "relevance") as Sort;
  const page = Math.max(1, Number.parseInt(params.get("page") ?? "1", 10) || 1);

  const layout = useSyncExternalStore(
    subscribe,
    () => (window.localStorage.getItem(LAYOUT_KEY) === "large" ? "large" : "small"),
    () => "small",
  );

  const [index, setIndex] = useState<SearchEntry[] | null>(null);
  useEffect(() => {
    let live = true;
    loadSearchIndex().then((entries) => live && setIndex(entries));
    return () => {
      live = false;
    };
  }, []);

  const [panel, setPanel] = useState<Panel | null>(null);
  const [open, setOpen] = useState(false);
  const [pendingSort, setPendingSort] = useState<Sort>("relevance");
  const [pendingType, setPendingType] = useState<SearchType | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const matches = index ? searchEntries(index, q).filter((e) => !type || e.type === type) : [];
  const sorted =
    sort === "relevance"
      ? matches
      : [...matches].sort((a, b) => a.title.localeCompare(b.title, "en", { sensitivity: "base" }));
  if (sort === "title-descending") sorted.reverse();
  const pages = Math.max(1, Math.ceil(sorted.length / PER_PAGE));
  const current = Math.min(page, pages);
  const visible = sorted.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  const href = (next: { sort?: Sort; type?: SearchType | null; page?: number }) => {
    const out = new URLSearchParams();
    const t = next.type === undefined ? type : next.type;
    const s = next.sort ?? sort;
    const p = next.page ?? current;
    if (t) out.set("type", t);
    out.set("q", q);
    if (s !== "relevance") out.set("sort_by", s);
    if (p > 1) out.set("page", String(p));
    return `/search?${out.toString()}`;
  };
  // Next.js keeps useSearchParams in step with history.pushState.
  const go = (next: Parameters<typeof href>[0], scroll = false) => {
    window.history.pushState(null, "", href(next));
    if (scroll) window.scrollTo({ top: 0 });
  };

  const openPanel = (which: Panel) => {
    setPanel(which);
    setPendingSort(sort);
    setPendingType(type);
    setOpen(true);
  };
  const apply = () => {
    setOpen(false);
    if (pendingSort !== sort || pendingType !== type) go({ sort: pendingSort, type: pendingType, page: 1 });
  };
  const reset = () => {
    setOpen(false);
    go({ sort: "relevance", page: 1 });
  };
  const chooseLayout = (next: "small" | "large") => {
    window.localStorage.setItem(LAYOUT_KEY, next);
    notify();
  };

  const count = index ? sorted.length : null;

  // Each new search (words + kind of result) is reported once to Google Analytics;
  // changing the sort or page is not a new search.
  const tracked = useRef("");
  useEffect(() => {
    const key = `${q}|${type ?? ""}`;
    if (count === null || !q || tracked.current === key) return;
    tracked.current = key;
    trackSearch(q, count, "results_page");
  }, [q, type, count]);
  const sortLabel = sortOptions.find((o) => o.value === sort)!.label;

  return (
    <>
      {/* Toolbar (live: 72px under the header, as on collection pages). */}
      <div className="mt-9 flex items-center justify-between gap-4 md:mt-[72px]">
        <div className="flex min-w-0 items-center gap-4">
          <div className={cn("flex shrink-0 p-[3px]", pill)}>
            <button type="button" className={toolbarButton} onClick={() => openPanel("sort")} aria-haspopup="dialog">
              Sort by
            </button>
            <button type="button" className={toolbarButton} onClick={() => openPanel("refine")} aria-haspopup="dialog">
              Refine
            </button>
          </div>
          {count !== null ? (
            <p className="text-[13px] leading-[22.5px] italic" role="status">
              {count} {count === 1 ? "result" : "results"} for &quot;{q}&quot;
            </p>
          ) : null}
        </div>
        <div className={cn("hidden md:flex", pill)}>
          <LayoutButton active={layout === "large"} label="Toggle larger product view" onClick={() => chooseLayout("large")}>
            <GridIcon cells={2} />
          </LayoutButton>
          <LayoutButton active={layout === "small"} label="Toggle smaller product view" onClick={() => chooseLayout("small")}>
            <GridIcon cells={3} />
          </LayoutButton>
        </div>
      </div>

      {/* Active choices: the sort (and kind of result) as chips, then CLEAR ALL. */}
      <div className="mt-8 flex flex-wrap items-center gap-4">
        <Chip label={`Sort By: ${sortLabel}`} onRemove={() => go({ sort: "relevance", page: 1 })} />
        {type && type !== "product" ? (
          <Chip label={`Type: ${typeLabel[type]}`} onRemove={() => go({ type: null, page: 1 })} />
        ) : null}
        <a
          href={href({ sort: "relevance", page: 1 })}
          className="text-[13px] leading-[22.5px] tracking-[1px] uppercase underline underline-offset-[5px]"
          onClick={(e) => {
            e.preventDefault();
            reset();
          }}
        >
          Clear all
        </a>
      </div>

      {count === 0 ? (
        <p className="mt-12 text-center text-[16px] leading-[24px]">
          {q ? "No products match this search." : "Enter a word to search the site."}
        </p>
      ) : null}

      <ul
        className={cn(
          "mt-[22px] grid list-none grid-cols-2 gap-x-4 gap-y-3 p-0 md:gap-x-8 md:gap-y-7",
          layout === "large" ? "md:grid-cols-2" : "md:grid-cols-4",
        )}
      >
        {visible.map((r) => (
          <li key={r.href}>
            <Link href={r.href} className={serviceCardStyles.card}>
              <div className={cn(serviceCardStyles.media, "grid place-items-center")}>
                {r.image ? (
                  // eslint-disable-next-line @next/next/no-img-element -- images are pre-sized at import
                  <img src={r.image} alt="" loading="lazy" className={serviceCardStyles.image} />
                ) : (
                  <span className="text-[13px] tracking-[1px] text-[#6b6b6b] uppercase">{typeLabel[r.type]}</span>
                )}
              </div>
              <h2 className="mt-3 font-body text-[15px] leading-[22.5px] tracking-[0] md:text-[16px] md:leading-[24px]">
                {r.title}
              </h2>
            </Link>
          </li>
        ))}
      </ul>

      {pages > 1 ? (
        <nav aria-label="Pages" className="mt-8 flex items-center justify-center gap-2 md:mt-7 md:gap-3">
          <PageArrow hidden={current === 1} href={href({ page: current - 1 })} label="Previous page" onClick={() => go({ page: current - 1 }, true)}>
            <ChevronLeft className="size-3" />
          </PageArrow>
          <span className="text-[13px] leading-[22.5px] tracking-[1px] uppercase md:leading-[24px]">
            {current} of {pages}
          </span>
          <PageArrow hidden={current === pages} href={href({ page: current + 1 })} label="Next page" onClick={() => go({ page: current + 1 }, true)}>
            <ChevronRight className="size-3" />
          </PageArrow>
        </nav>
      ) : null}

      <div className="mt-16 text-center">
        <a
          href="/search"
          className="text-[13px] leading-[22.5px] tracking-[1px] uppercase underline underline-offset-[5px]"
          onClick={(e) => {
            e.preventDefault();
            openSearch();
          }}
        >
          Search again
        </a>
      </div>

      {/* Side panel, as on collection pages. */}
      <div
        className="group/panel pointer-events-none fixed inset-0 z-100 overflow-hidden data-[open=true]:pointer-events-auto"
        data-open={open}
        aria-hidden={!open}
      >
        <div
          className="absolute inset-0 bg-black opacity-0 transition-[opacity] duration-500 group-data-[open=true]/panel:opacity-30"
          onClick={() => setOpen(false)}
        />
        <button
          type="button"
          aria-label="Close"
          tabIndex={open ? 0 : -1}
          className="absolute top-[14px] right-[calc(80%+12px)] cursor-pointer text-white opacity-0 transition-[opacity] duration-500 group-data-[open=true]/panel:opacity-100 md:right-[415px]"
          onClick={() => setOpen(false)}
        >
          <CloseIcon width={22} height={22} />
        </button>
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Sort and refine"
          className="absolute inset-y-0 right-0 flex w-[80%] translate-x-full flex-col bg-white transition-[transform] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-data-[open=true]/panel:translate-x-0 md:w-[400px]"
        >
          <div className="flex-1 overflow-y-auto px-4 pt-8 pb-4">
            <PanelSection title="Sort by" open={panel === "sort"} onToggle={() => setPanel(panel === "sort" ? null : "sort")} tabbable={open}>
              {sortOptions.map((o) => (
                <Choice key={o.value} label={o.label} selected={pendingSort === o.value} tabbable={open} onSelect={() => setPendingSort(o.value)} />
              ))}
            </PanelSection>
            <PanelSection title="Refine" open={panel === "refine"} onToggle={() => setPanel(panel === "refine" ? null : "refine")} tabbable={open}>
              {types.map((t) => (
                <Choice
                  key={t}
                  label={`${typeLabel[t]}s`}
                  selected={pendingType === t}
                  tabbable={open}
                  onSelect={() => setPendingType(pendingType === t ? null : t)}
                />
              ))}
            </PanelSection>
          </div>
          <a
            href="/search"
            tabIndex={open ? 0 : -1}
            className="flex items-center gap-3 border-t border-hairline px-8 py-[33px] text-[13px] leading-[24px] capitalize"
            onClick={(e) => {
              e.preventDefault();
              setOpen(false);
              openSearch();
            }}
          >
            <SearchIcon className="size-6" />
            Search by name
          </a>
          <div className="grid grid-cols-2 gap-4 border-t border-hairline p-4">
            <button
              type="button"
              tabIndex={open ? 0 : -1}
              className="h-[45px] cursor-pointer bg-brand text-[15px] tracking-[1px] text-white uppercase md:text-[16px]"
              onClick={apply}
            >
              Apply
            </button>
            <button
              type="button"
              tabIndex={open ? 0 : -1}
              className="h-[45px] cursor-pointer border-2 border-brand text-[15px] tracking-[1px] text-brand uppercase md:text-[16px]"
              onClick={reset}
            >
              Reset
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

function Chip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <button
      type="button"
      className="inline-flex h-[26px] cursor-pointer items-center gap-2 rounded-[13px] bg-panel px-3 text-[12px] leading-[18px]"
      onClick={onRemove}
      aria-label={`Remove ${label}`}
    >
      {label}
      <CloseIcon width={8} height={8} />
    </button>
  );
}
