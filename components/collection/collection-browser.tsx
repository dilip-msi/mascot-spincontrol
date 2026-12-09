"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { serviceCardStyles, type ServiceCardData } from "@/components/cards/service-card";
import { ChevronDown, ChevronLeft, ChevronRight, CloseIcon, SearchIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { openSearch } from "@/lib/search";

/*
 * Collection page body, rebuilt from the live theme (Blockshop "collection
 * navigation" + paginated grid):
 *  - toolbar: BROWSE · SORT BY · REFINE in a pill, and a 2-up / 4-up grid toggle
 *    (phones: BROWSE and REFINE only, no toggle);
 *  - the three buttons open a side panel (browse collections, sort, refine,
 *    search by name, Apply / Reset);
 *  - 16 tests per page with "1 OF 2" and round arrows.
 * Sort and page live in the address (?sort_by=…&page=2, the Shopify names), so
 * the static page shows page 1 until this script reads them.
 */

export const PER_PAGE = 16;

type Sort = "manual" | "title-ascending" | "title-descending";
const sortOptions: { value: Sort; label: string }[] = [
  { value: "manual", label: "Featured" },
  { value: "title-ascending", label: "Alphabetically, A-Z" },
  { value: "title-descending", label: "Alphabetically, Z-A" },
];
type Panel = "browse" | "sort" | "refine";
type Layout = "small" | "large";
export const LAYOUT_KEY = "collection-layout";

function sortServices(services: ServiceCardData[], sort: Sort) {
  if (sort === "manual") return services;
  const sorted = [...services].sort((a, b) => a.title.localeCompare(b.title, "en", { sensitivity: "base" }));
  return sort === "title-descending" ? sorted.reverse() : sorted;
}

function parseParams(search: string) {
  const params = new URLSearchParams(search);
  const sort = params.get("sort_by");
  return {
    sort: (sortOptions.some((o) => o.value === sort) ? sort : "manual") as Sort,
    page: Math.max(1, Number.parseInt(params.get("page") ?? "1", 10) || 1),
  };
}

/* The address and the saved grid size are read as external stores, so the static
   HTML (page 1, featured order, small grid) is replaced right after it loads. */
const CHANGE = "collection-browser-change";
export function subscribe(callback: () => void) {
  window.addEventListener("popstate", callback);
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGE, callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGE, callback);
  };
}
export const notify = () => window.dispatchEvent(new Event(CHANGE));

/** Toolbar text buttons (live: 14px, 1px letter spacing, uppercase; 13px on phones). */
export const toolbarButton =
  "h-8 cursor-pointer rounded-2xl px-4 text-[13px] leading-[22.5px] tracking-[1px] uppercase md:px-3 md:text-[14px] md:leading-[24px]";
export const pill = "rounded-[20px] border border-hairline";

export function CollectionBrowser({
  slug,
  services,
  collections,
  breadcrumbs,
}: {
  slug: string;
  services: ServiceCardData[];
  collections: { slug: string; title: string }[];
  breadcrumbs: ReactNode;
}) {
  const router = useRouter();
  const search = useSyncExternalStore(subscribe, () => window.location.search, () => "");
  const { sort, page } = parseParams(search);
  const layout = useSyncExternalStore(
    subscribe,
    () => (window.localStorage.getItem(LAYOUT_KEY) === "large" ? "large" : "small") as Layout,
    () => "small" as Layout,
  );
  const [panel, setPanel] = useState<Panel | null>(null);
  const [open, setOpen] = useState(false);
  // Choices made in the panel; they take effect on Apply.
  const [pendingCollection, setPendingCollection] = useState(slug);
  const [pendingSort, setPendingSort] = useState<Sort>("manual");

  // The panel: Esc closes it, and the page behind does not scroll.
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

  const sorted = sortServices(services, sort);
  const pages = Math.max(1, Math.ceil(sorted.length / PER_PAGE));
  const current = Math.min(page, pages);
  const visible = sorted.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  const href = (next: { sort?: Sort; page?: number }) => {
    const s = next.sort ?? sort;
    const p = next.page ?? current;
    const params = new URLSearchParams();
    if (s !== "manual") params.set("sort_by", s);
    if (p > 1) params.set("page", String(p));
    const query = params.toString();
    return `/collections/${slug}${query ? `?${query}` : ""}`;
  };

  const go = (next: { sort?: Sort; page?: number }, scroll = false) => {
    window.history.pushState(null, "", href(next));
    notify();
    if (scroll) window.scrollTo({ top: 0 });
  };

  const openPanel = (which: Panel) => {
    setPanel(which);
    setPendingCollection(slug);
    setPendingSort(sort);
    setOpen(true);
  };

  const apply = () => {
    setOpen(false);
    if (pendingCollection !== slug) {
      const query = pendingSort !== "manual" ? `?sort_by=${pendingSort}` : "";
      router.push(`/collections/${pendingCollection}${query}`);
    } else if (pendingSort !== sort) {
      go({ sort: pendingSort, page: 1 });
    }
  };

  const reset = () => {
    setPendingCollection(slug);
    setPendingSort("manual");
    setOpen(false);
    if (sort !== "manual" || current !== 1) go({ sort: "manual", page: 1 });
  };

  const chooseLayout = (next: Layout) => {
    window.localStorage.setItem(LAYOUT_KEY, next);
    notify();
  };

  return (
    <>
      {/* Toolbar. Live: 72px under the title, 40px tall; phones: two pills at each side. */}
      <div className="mt-9 flex items-center justify-between md:mt-[72px]">
        <div className={cn("hidden p-[3px] md:flex", pill)}>
          <button type="button" className={toolbarButton} onClick={() => openPanel("browse")} aria-haspopup="dialog">
            Browse
          </button>
          <button type="button" className={toolbarButton} onClick={() => openPanel("sort")} aria-haspopup="dialog">
            Sort by
          </button>
          <button type="button" className={toolbarButton} onClick={() => openPanel("refine")} aria-haspopup="dialog">
            Refine
          </button>
        </div>
        <button
          type="button"
          className={cn(toolbarButton, "border border-hairline md:hidden")}
          onClick={() => openPanel("browse")}
          aria-haspopup="dialog"
        >
          Browse
        </button>
        <button
          type="button"
          className={cn(toolbarButton, "border border-hairline md:hidden")}
          onClick={() => openPanel("refine")}
          aria-haspopup="dialog"
        >
          Refine
        </button>
        <div className={cn("hidden md:flex", pill)}>
          <LayoutButton active={layout === "large"} label="Toggle larger product view" onClick={() => chooseLayout("large")}>
            <GridIcon cells={2} />
          </LayoutButton>
          <LayoutButton active={layout === "small"} label="Toggle smaller product view" onClick={() => chooseLayout("small")}>
            <GridIcon cells={3} />
          </LayoutButton>
        </div>
      </div>

      {/* Breadcrumb in the 1200px column (live: 78px under the toolbar, 37px on phones). */}
      <div className="mx-auto mt-[35px] max-w-page md:mt-[74px]">{breadcrumbs}</div>

      {/* Grid. Live: 4 across (2 with the large view; 2 on phones), 32px apart (16px), 51px under the
          breadcrumb (its 24px bottom margin collapses into this one). */}
      <ul
        className={cn(
          "mt-[35px] grid list-none grid-cols-2 gap-x-4 gap-y-3 p-0 md:gap-x-8 md:gap-y-7",
          layout === "large" ? "md:grid-cols-2" : "md:grid-cols-4",
        )}
      >
        {visible.map((s) => (
          <li key={s.slug}>
            <Link href={`/collections/${slug}/products/${s.slug}`} className={serviceCardStyles.card}>
              <div className={serviceCardStyles.media}>
                {s.image ? (
                  // eslint-disable-next-line @next/next/no-img-element -- images are pre-sized at import
                  <img src={s.image} alt="" loading="lazy" className={serviceCardStyles.image} />
                ) : null}
              </div>
              <h2 className="mt-3 font-body text-[15px] leading-[22.5px] tracking-[0] md:text-[16px] md:leading-[24px]">
                {s.title}
              </h2>
            </Link>
          </li>
        ))}
      </ul>

      {pages > 1 ? (
        <nav
          aria-label="Pages"
          className="mt-8 flex items-center justify-center gap-2 md:mt-7 md:gap-3"
        >
          <PageArrow hidden={current === 1} href={href({ page: 1 })} label="First page" onClick={() => go({ page: 1 }, true)}>
            <span className="flex items-center">
              <span className="h-[9px] w-px bg-current" />
              <ChevronLeft className="size-3" />
            </span>
          </PageArrow>
          <PageArrow hidden={current === 1} href={href({ page: current - 1 })} label="Previous page" onClick={() => go({ page: current - 1 }, true)}>
            <ChevronLeft className="size-3" />
          </PageArrow>
          <span className="text-[13px] leading-[22.5px] tracking-[1px] uppercase md:leading-[24px]">
            {current} of {pages}
          </span>
          <PageArrow hidden={current === pages} href={href({ page: current + 1 })} label="Next page" onClick={() => go({ page: current + 1 }, true)}>
            <ChevronRight className="size-3" />
          </PageArrow>
          <PageArrow hidden={current === pages} href={href({ page: pages })} label="Last page" onClick={() => go({ page: pages }, true)}>
            <span className="flex items-center">
              <ChevronRight className="size-3" />
              <span className="h-[9px] w-px bg-current" />
            </span>
          </PageArrow>
        </nav>
      ) : null}

      {/* Side panel (live: 400px from the right, 80% of the screen on phones). */}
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
          aria-label="Browse and sort"
          className="absolute inset-y-0 right-0 flex w-[80%] translate-x-full flex-col bg-white transition-[transform] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-data-[open=true]/panel:translate-x-0 md:w-[400px]"
        >
          <div className="flex-1 overflow-y-auto px-4 pt-8 pb-4">
            <PanelSection title="Browse collections" open={panel === "browse"} onToggle={() => setPanel(panel === "browse" ? null : "browse")} tabbable={open}>
              {collections.map((c) => (
                <Choice
                  key={c.slug}
                  label={c.title}
                  selected={pendingCollection === c.slug}
                  tabbable={open}
                  onSelect={() => setPendingCollection(c.slug)}
                />
              ))}
            </PanelSection>
            <PanelSection title="Sort by" open={panel === "sort"} onToggle={() => setPanel(panel === "sort" ? null : "sort")} tabbable={open}>
              {sortOptions.map((o) => (
                <Choice
                  key={o.value}
                  label={o.label}
                  selected={pendingSort === o.value}
                  tabbable={open}
                  onSelect={() => setPendingSort(o.value)}
                />
              ))}
            </PanelSection>
            <PanelSection title="Refine" open={panel === "refine"} onToggle={() => setPanel(panel === "refine" ? null : "refine")} tabbable={open}>
              <p className="px-[17px] pb-2 text-[13px] leading-[24px]">No filters are available for these tests.</p>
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

export function LayoutButton({
  active,
  label,
  onClick,
  children,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      className={cn("grid size-10 cursor-pointer place-items-center", active ? "text-black" : "text-[#d9d9d9]")}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

/** The theme's grid icons: 2×2 (large view) or 3×3 (small view) squares. */
export function GridIcon({ cells }: { cells: 2 | 3 }) {
  const size = cells === 2 ? 5 : 3;
  const step = cells === 2 ? 7 : 5;
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" fill="currentColor">
      {Array.from({ length: cells * cells }, (_, i) => (
        <rect key={i} x={(i % cells) * step} y={Math.floor(i / cells) * step} width={size} height={size} />
      ))}
    </svg>
  );
}

export function PageArrow({
  hidden,
  href,
  label,
  onClick,
  children,
}: {
  hidden: boolean;
  href: string;
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      aria-label={label}
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}
      className={cn(
        "grid size-11 place-items-center rounded-full border border-hairline md:size-8",
        hidden && "invisible",
      )}
      onClick={(e) => {
        e.preventDefault();
        onClick();
      }}
    >
      {children}
    </a>
  );
}

export function PanelSection({
  title,
  open,
  onToggle,
  tabbable,
  children,
}: {
  title: string;
  open: boolean;
  onToggle: () => void;
  tabbable: boolean;
  children: ReactNode;
}) {
  return (
    <div className="mb-4">
      <button
        type="button"
        aria-expanded={open}
        tabIndex={tabbable ? 0 : -1}
        className={cn(
          "inline-flex h-10 cursor-pointer items-center gap-[6px] rounded-[20px] border-2 px-[14px] text-[13px] leading-[22.5px] tracking-[1px] uppercase md:text-[14px] md:leading-[24px]",
          open ? "border-black" : "border-transparent",
        )}
        onClick={onToggle}
      >
        {title}
        <ChevronDown className={cn("size-[10px]", open && "[transform:rotate(180deg)]")} />
      </button>
      {open ? <ul className="mt-2 list-none p-0">{children}</ul> : null}
    </div>
  );
}

export function Choice({
  label,
  selected,
  tabbable,
  onSelect,
}: {
  label: string;
  selected: boolean;
  tabbable: boolean;
  onSelect: () => void;
}) {
  return (
    <li className="mb-2">
      <button
        type="button"
        aria-pressed={selected}
        tabIndex={tabbable ? 0 : -1}
        className={cn(
          "ml-[5px] inline-flex min-h-7 cursor-pointer items-center gap-2 rounded-[14px] px-3 text-left text-[13px] leading-[22.5px] capitalize md:leading-[24px]",
          selected && "bg-panel",
        )}
        onClick={onSelect}
      >
        {label}
        {selected ? <CloseIcon width={10} height={10} /> : null}
      </button>
    </li>
  );
}
