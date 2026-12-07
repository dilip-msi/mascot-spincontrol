import MiniSearch from "minisearch";

/**
 * Site search, shared by the search box (header) and the /search page.
 * The index is a static JSON file (/search.json) written at build time, and all
 * matching happens in the browser (MiniSearch), so search works on free static
 * hosting. It finds tests first, plus collections and blog posts; site pages
 * (About us, team…) are deliberately left out.
 */

export type SearchType = "product" | "collection" | "article";

export type SearchEntry = {
  type: SearchType;
  title: string;
  href: string;
  image: string | null;
  /** Tags (Shopify tags such as "SPF"), searched with extra weight. */
  tags: string;
  /** Plain text the entry can be found by (description, excerpt…). */
  text: string;
};

export const SEARCH_INDEX_URL = "/search.json";

const STOP_WORDS = new Set(["a", "an", "and", "the", "of", "for", "to", "in", "on", "with", "by", "or", "is", "are"]);

/**
 * Lowercases a word and reduces it to a rough stem, so different forms match:
 * moisturising / moisturizing / moisturization -> "moisturiz", tests -> "test".
 * Applied to the index and to what visitors type.
 */
export function normalizeTerm(word: string): string | null {
  let t = word.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
  if (!t || STOP_WORDS.has(t)) return null;
  t = t.replace(/is(ing|ation|ations|e|ed|er|es)$/, "iz$1");
  for (const [suffix, keep] of [
    ["izations", "iz"],
    ["ization", "iz"],
    ["ations", ""],
    ["ation", ""],
    ["ings", ""],
    ["ing", ""],
    ["ed", ""],
    ["es", ""],
  ] as const) {
    if (t.endsWith(suffix) && t.length - suffix.length >= 4) return t.slice(0, -suffix.length) + keep;
  }
  if (t.endsWith("s") && !/(ss|is|us)$/.test(t) && t.length >= 5) return t.slice(0, -1);
  return t;
}

const engines = new WeakMap<readonly SearchEntry[], MiniSearch<SearchEntry & { id: number }>>();

function engineFor(index: readonly SearchEntry[]) {
  let engine = engines.get(index);
  if (!engine) {
    engine = new MiniSearch<SearchEntry & { id: number }>({
      fields: ["title", "tags", "text"],
      processTerm: normalizeTerm,
      searchOptions: {
        processTerm: normalizeTerm,
        // Title words count most, then tags, then the description.
        boost: { title: 4, tags: 2 },
        // Every word must match; the last may be unfinished ("hai" finds hair).
        combineWith: "AND",
        prefix: (term, i, terms) => i === terms.length - 1 || term.length >= 4,
        // Small typos in longer words: 1 letter off from 5 letters, 2 from 10.
        fuzzy: (term) => (term.length >= 5 ? 0.2 : false),
      },
    });
    engine.addAll(index.map((entry, id) => ({ ...entry, id })));
    engines.set(index, engine);
  }
  return engine;
}

/** Entries matching every word of the query, best match first. */
export function searchEntries(index: readonly SearchEntry[], query: string): SearchEntry[] {
  if (!query.trim()) return [];
  return engineFor(index)
    .search(query)
    .map((r) => index[r.id as number]);
}

/** The /search page address for a query (tests only, as the live search box does). */
export function searchHref(query: string, type: SearchType | null = "product") {
  const params = new URLSearchParams();
  if (type) params.set("type", type);
  params.set("q", query.trim());
  return `/search?${params.toString()}`;
}

/** Event that opens the search box from anywhere (menu, "Search again"…). */
export const OPEN_SEARCH_EVENT = "open-site-search";
export const openSearch = () => window.dispatchEvent(new Event(OPEN_SEARCH_EVENT));

let cache: Promise<SearchEntry[]> | null = null;

/** Loads the index once per visit. */
export function loadSearchIndex(): Promise<SearchEntry[]> {
  cache ??= fetch(SEARCH_INDEX_URL)
    .then((r) => (r.ok ? (r.json() as Promise<SearchEntry[]>) : []))
    .catch(() => {
      cache = null;
      return [];
    });
  return cache;
}

type Tracker = { gtag?: (...args: unknown[]) => void; dataLayer?: unknown[] };

/**
 * Reports a search to Google Analytics as a "search" event (GA4's recommended
 * name) with the words typed and how many results came back, so searches with
 * no results show up too. Uses gtag when the Google tag is installed, otherwise
 * Google Tag Manager's dataLayer; does nothing when neither is set up.
 */
export function trackSearch(term: string, results: number, source: "search_box" | "results_page") {
  const w = window as unknown as Tracker;
  const params = { search_term: term.trim().toLowerCase(), results_count: results, search_source: source };
  if (!params.search_term) return;
  if (typeof w.gtag === "function") w.gtag("event", "search", params);
  else if (Array.isArray(w.dataLayer)) w.dataLayer.push({ event: "search", ...params });
}
