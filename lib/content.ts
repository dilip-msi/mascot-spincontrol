import { createReader } from "@keystatic/core/reader";
import Markdoc, { type Node } from "@markdoc/markdoc";
import keystaticConfig from "@/keystatic.config";
import { getImageSize } from "@/lib/image-size";
import type { SearchEntry } from "@/lib/search";

/**
 * Read-only access to the CMS content in /content.
 *
 * Pages are statically generated (generateStaticParams + dynamicParams =
 * false), so content is only ever read during the build. The deployed
 * Cloudflare worker has no file system; a CMS save triggers a rebuild.
 *
 * Results must be plain, serialisable data: Markdoc fields are transformed into
 * a JSON render tree here and turned into React by <RichText>.
 */

const reader = createReader(process.cwd(), keystaticConfig);

export type RenderTree = unknown;

/**
 * Checks the node's shape rather than `instanceof Markdoc.Ast.Node`: the reader
 * and this file can load different builds (ESM/CJS) of Markdoc, which makes
 * `instanceof` fail and the field look empty.
 */
function isMarkdocField(value: unknown): value is { node: Node } {
  if (typeof value !== "object" || value === null || !("node" in value)) return false;
  const node = (value as { node: unknown }).node;
  return (
    typeof node === "object" &&
    node !== null &&
    "$$mdtype" in node &&
    (node as { $$mdtype: unknown }).$$mdtype === "Node" &&
    typeof (node as { walk?: unknown }).walk === "function"
  );
}

/** Recursively converts Markdoc fields to plain render trees. */
function toPlain<T>(value: T): T {
  if (isMarkdocField(value)) {
    const tree = Markdoc.transform(value.node);
    return JSON.parse(JSON.stringify(tree)) as T;
  }
  if (Array.isArray(value)) return value.map(toPlain) as T;
  if (typeof value === "object" && value !== null) {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, toPlain(v)]),
    ) as T;
  }
  return value;
}

async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    console.error("[content] read failed", error);
    return fallback;
  }
}

const deep = { resolveLinkedFiles: true } as const;

// ---------------------------------------------------------------------------
// Services (Shopify "products")
// ---------------------------------------------------------------------------

export async function getServiceSlugs() {
  return safe(async () => {
    const all = await reader.collections.services.all();
    return all.filter((s) => s.entry.published).map((s) => s.slug);
  }, []);
}

export async function getService(slug: string) {
  return safe(async () => {
    const entry = await reader.collections.services.read(slug, deep);
    if (!entry || !entry.published) return null;
    return toPlain({ slug, ...entry, autoDescription: await excerpt(entry.body) });
  }, null);
}

async function getServiceCards(slugs: readonly (string | null)[]) {
  const cards = await Promise.all(
    slugs.filter((s): s is string => Boolean(s)).map(async (slug) => {
      const entry = await reader.collections.services.read(slug);
      if (!entry || !entry.published) return null;
      return { slug, title: entry.title, image: entry.images[0] ?? null, summary: entry.summary };
    }),
  );
  return cards.filter((c) => c !== null);
}

// ---------------------------------------------------------------------------
// Collections
// ---------------------------------------------------------------------------

export async function getCollectionSlugs() {
  return safe(async () => {
    const all = await reader.collections.collections.all();
    return all.filter((c) => c.entry.published).map((c) => c.slug);
  }, []);
}

export async function getCollection(slug: string) {
  return safe(async () => {
    const entry = await reader.collections.collections.read(slug, deep);
    if (!entry || !entry.published) return null;
    const services = await getServiceCards(entry.services);
    return toPlain({ slug, ...entry, services, autoDescription: await excerpt(entry.description) });
  }, null);
}

export async function getCollectionCards(slugs: readonly (string | null)[]) {
  return safe(async () => {
    const cards = await Promise.all(
      slugs.filter((s): s is string => Boolean(s)).map(async (slug) => {
        const entry = await reader.collections.collections.read(slug);
        if (!entry || !entry.published) return null;
        return { slug, title: entry.title, image: entry.image, tileImage: entry.tileImage };
      }),
    );
    return cards.filter((c) => c !== null);
  }, []);
}

export async function getCollectionPreview(slug: string | null, limit: number) {
  if (!slug) return null;
  return safe(async () => {
    const entry = await reader.collections.collections.read(slug);
    if (!entry || !entry.published) return null;
    const services = await getServiceCards(entry.services.slice(0, limit));
    return { slug, title: entry.title, services };
  }, null);
}

// ---------------------------------------------------------------------------
// Pages
// ---------------------------------------------------------------------------

export async function getPageSlugs() {
  return safe(async () => {
    const all = await reader.collections.pages.all();
    return all.filter((p) => p.entry.published).map((p) => p.slug);
  }, []);
}

export async function getPage(slug: string) {
  return safe(async () => {
    const entry = await reader.collections.pages.read(slug, deep);
    if (!entry || !entry.published) return null;
    return toPlain({ slug, ...entry, autoDescription: await excerpt(entry.body) });
  }, null);
}

// ---------------------------------------------------------------------------
// Blogs & articles
// ---------------------------------------------------------------------------

async function readPublishedArticles() {
  const all = await reader.collections.articles.all();
  return all
    .filter((a) => a.entry.published)
    .sort((a, b) => b.entry.publishedAt.localeCompare(a.entry.publishedAt));
}

export async function getBlogSlugs() {
  return safe(() => reader.collections.blogs.list(), []);
}

export async function getBlog(slug: string) {
  return safe(async () => {
    const blog = await reader.collections.blogs.read(slug);
    if (!blog) return null;
    const articles = (await readPublishedArticles())
      .filter((a) => a.entry.blog === slug)
      .map((a) => ({
        slug: a.slug,
        blog: slug,
        title: a.entry.title,
        publishedAt: a.entry.publishedAt,
        author: a.entry.author,
        image: a.entry.image,
        imageSize: getImageSize(a.entry.image),
        excerpt: a.entry.excerpt,
      }));
    return { slug, ...blog, articles };
  }, null);
}

export async function getArticleParams() {
  return safe(async () => {
    const articles = await readPublishedArticles();
    return articles
      .filter((a) => a.entry.blog)
      .map((a) => ({ blog: a.entry.blog as string, article: a.slug }));
  }, []);
}

export async function getArticle(blog: string, slug: string) {
  return safe(async () => {
    const entry = await reader.collections.articles.read(slug, deep);
    if (!entry || !entry.published || entry.blog !== blog) return null;
    const blogEntry = await reader.collections.blogs.read(blog);
    return toPlain({ slug, ...entry, blogTitle: blogEntry?.title ?? blog });
  }, null);
}

export async function getLatestArticles(blog: string | null, limit: number) {
  return safe(async () => {
    const articles = await readPublishedArticles();
    return articles
      .filter((a) => !blog || a.entry.blog === blog)
      .slice(0, limit)
      .map((a) => ({
        slug: a.slug,
        blog: a.entry.blog,
        title: a.entry.title,
        publishedAt: a.entry.publishedAt,
        author: a.entry.author,
        image: a.entry.image,
        imageSize: getImageSize(a.entry.image),
        excerpt: a.entry.excerpt,
      }));
  }, []);
}

// ---------------------------------------------------------------------------
// Jobs (careers)
// ---------------------------------------------------------------------------

/** Open jobs, A–Z by title (the order the CareerHire widget used). */
export async function getOpenJobs() {
  return safe(async () => {
    const all = await reader.collections.jobs.all();
    return all
      .filter((j) => j.entry.open)
      .map((j) => ({
        slug: j.slug,
        title: j.entry.title,
        location: j.entry.location,
        category: j.entry.category,
        employmentType: j.entry.employmentType,
        salary: j.entry.salary,
      }))
      .sort((a, b) => a.title.localeCompare(b.title));
  }, []);
}

export type JobSummary = Awaited<ReturnType<typeof getOpenJobs>>[number];

export async function getJobSlugs() {
  return safe(async () => (await reader.collections.jobs.all()).filter((j) => j.entry.open).map((j) => j.slug), []);
}

export async function getJob(slug: string) {
  return safe(async () => {
    const job = await reader.collections.jobs.read(slug, deep);
    return job && job.open ? toPlain(job) : null;
  }, null);
}

// ---------------------------------------------------------------------------
// Cross-cutting queries
// ---------------------------------------------------------------------------

/** Collections holding (almost) every test: no use for picking related tests. */
const CATCH_ALL_COLLECTIONS = new Set(["product-testing", "best-selling-collection", "new-collection"]);

/** "You may also like": other services from the first collection containing this one. */
export async function getRelatedServices(slug: string, limit = 4) {
  return safe(async () => {
    const collections = await reader.collections.collections.all();
    const home = collections.find(
      (c) => c.entry.published && !CATCH_ALL_COLLECTIONS.has(c.slug) && c.entry.services.includes(slug),
    );
    if (!home) return [];
    const others = home.entry.services.filter((s) => s && s !== slug);
    return getServiceCards(others.slice(0, limit));
  }, []);
}

/** Plain text of a Markdoc field (read lazily by `.all()`), for the search index. */
async function markdocText(field: unknown, limit = 2000): Promise<string> {
  const value = typeof field === "function" ? await (field as () => Promise<unknown>)() : field;
  if (!isMarkdocField(value)) return "";
  const parts: string[] = [];
  for (const node of value.node.walk()) {
    if (node.type === "text" && typeof node.attributes.content === "string") parts.push(node.attributes.content);
  }
  return parts.join(" ").replace(/\s+/g, " ").trim().slice(0, limit);
}

/**
 * About 155 characters of an entry's text, cut at a word: the meta description
 * Shopify generated when no "SEO description" was written. Empty when the
 * entry has no text of its own (e.g. a page built only from sections).
 */
async function excerpt(field: unknown, limit = 155): Promise<string> {
  const text = (await markdocText(field, 1000)).replace(/\s+([.,;:!?)])/g, "$1");
  if (text.length <= limit) return text;
  return `${text.slice(0, limit + 1).replace(/\s+\S*$/, "")}…`;
}

/** Every public URL, for /sitemap.xml. Hidden entries are left out, as on the site itself. */
export async function getSitemapPaths(): Promise<{ path: string; lastModified?: string }[]> {
  const [services, collections, pages, blogs, articles, jobs] = await Promise.all([
    getServiceSlugs(),
    getCollectionSlugs(),
    getPageSlugs(),
    getBlogSlugs(),
    safe(readPublishedArticles, []),
    getJobSlugs(),
  ]);
  return [
    { path: "/" },
    { path: "/collections" },
    ...collections.map((slug) => ({ path: `/collections/${slug}` })),
    ...services.map((slug) => ({ path: `/products/${slug}` })),
    ...pages.map((slug) => ({ path: `/pages/${slug}` })),
    ...blogs.map((slug) => ({ path: `/blogs/${slug}` })),
    ...articles
      .filter((a) => a.entry.blog)
      .map((a) => ({ path: `/blogs/${a.entry.blog}/${a.slug}`, lastModified: a.entry.publishedAt || undefined })),
    ...jobs.map((slug) => ({ path: `/careers/${slug}` })),
  ];
}

/**
 * Everything the site search can find, served as /search.json (built once at
 * build time): the tests first, then collections and blog posts, each with its
 * tags and the text it can be found by. Site pages (About us, team, careers…)
 * are left out on purpose: search is for finding tests.
 */
export async function getSearchIndex(): Promise<SearchEntry[]> {
  return safe(async () => {
    const [services, collections, articles] = await Promise.all([
      reader.collections.services.all(),
      reader.collections.collections.all(),
      readPublishedArticles(),
    ]);
    return Promise.all([
      ...services
        .filter((s) => s.entry.published)
        .map(async (s) => ({
          type: "product" as const,
          title: s.entry.title,
          href: `/products/${s.slug}`,
          image: s.entry.images[0] ?? null,
          tags: s.entry.tags.join(" "),
          text: [s.entry.summary, await markdocText(s.entry.body)].filter(Boolean).join(" "),
        })),
      ...collections
        .filter((c) => c.entry.published)
        .map(async (c) => ({
          type: "collection" as const,
          title: c.entry.title,
          href: `/collections/${c.slug}`,
          image: c.entry.image ?? null,
          tags: "",
          text: await markdocText(c.entry.description),
        })),
      ...articles.map(async (a) => ({
        type: "article" as const,
        title: a.entry.title,
        href: `/blogs/${a.entry.blog}/${a.slug}`,
        image: a.entry.image,
        tags: a.entry.tags.join(" "),
        text: [a.entry.excerpt, await markdocText(a.entry.body)].filter(Boolean).join(" "),
      })),
    ]);
  }, []);
}

// ---------------------------------------------------------------------------
// Singletons (site-wide settings)
// ---------------------------------------------------------------------------

export async function getHomepage() {
  return safe(async () => toPlain(await reader.singletons.homepage.read(deep)), null);
}

export async function getHeader() {
  return safe(() => reader.singletons.header.read(), null);
}

export async function getFooter() {
  return safe(() => reader.singletons.footer.read(), null);
}

export async function getAnnouncement() {
  return safe(() => reader.singletons.announcement.read(), null);
}

export async function getSettings() {
  return safe(() => reader.singletons.settings.read(), null);
}
