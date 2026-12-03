import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import keystaticConfig from "@/keystatic.config";
import { getArticle, getArticleParams, getBlog, getBlogSlugs, getLatestArticles } from "@/lib/content";

/**
 * The blog content as the site reads it at build time (Keystatic reader over
 * content/), checked against the live site's blog.
 */

const ROOT = process.cwd();
const articlesDir = path.join(ROOT, "content", "articles");

describe("blogs", () => {
  it("has the live site's blogs", async () => {
    expect((await getBlogSlugs()).sort()).toEqual(["faq", "hair", "latest-posts", "skin", "special-days-1"]);
  });

  it("lists the 13 Latest Posts newest first, as on the live site", async () => {
    const blog = await getBlog("latest-posts");
    expect(blog?.bannerTitle).toBe("Blogs");
    const slugs = blog!.articles.map((a) => a.slug);
    expect(slugs).toEqual([
      "spf-50-your-skin-s-best-friend-or-just-another-gimmick",
      "beyond-beauty-unmasking-the-science-of-effective-skincare",
      "how-clinical-testing-builds-bridges-of-trust-and-boosts-brand-loyalty",
      "weaving-innovation-mascot-spincontrol-indias-role-in-startups-venture-capital-and-clinical-testing",
      "why-cosmetic-safety-testing-matters-for-your-brand-and-your-customers",
      "is-cruelty-free-testing-the-future-of-beauty-and-personal-care-products",
      "the-ultimate-guide-to-in-vivo-testing",
      "the-ultimate-guide-to-in-vitro-testing",
      "how-to-effectively-market-your-beauty-products-clinical-trial-results",
      "common-misconceptions-about-cosmetic-clinical-trials-debunked",
      "the-role-of-technology-in-modern-cosmetic-clinical-trials",
      "understanding-the-importance-of-consumer-testing-in-cosmetic-clinical-trials",
      "the-benefits-of-conducting-clinical-trials-for-beauty-brands",
    ]);
  });

  it("has the empty blogs (live shows 'No articles found.')", async () => {
    for (const slug of ["faq", "hair", "skin", "special-days-1"]) {
      expect((await getBlog(slug))?.articles).toEqual([]);
    }
  });

  it("feeds the homepage with the 3 newest posts", async () => {
    const latest = await getLatestArticles("latest-posts", 3);
    expect(latest.map((a) => a.title)).toEqual([
      "SPF 50: Your Skin’s Best Friend or Just Another Gimmick?", // curly apostrophe, as on live
      "Beyond Beauty: Unmasking the Science of Effective Skincare",
      "How Clinical Testing Builds Bridges of Trust and Boosts Brand Loyalty",
    ]);
  });
});

describe("every article", async () => {
  const blog = await getBlog("latest-posts");
  const articles = blog!.articles;

  it.each(articles.map((a) => [a.slug, a] as const))("%s has a title, date, author, excerpt and image", (_slug, a) => {
    expect(a.title.length).toBeGreaterThan(10);
    expect(a.publishedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(a.author).toBeTruthy();
    expect(a.excerpt.length).toBeGreaterThan(40);
    expect(a.excerpt).not.toContain("…"); // live uses three dots
    expect(a.image).toMatch(/^\/images\/articles\//);
    expect(existsSync(path.join(ROOT, "public", a.image!))).toBe(true);
    expect(a.imageSize?.width).toBeGreaterThan(0);
  });

  it.each(articles.map((a) => [a.slug] as const))("%s has its full body text", async (slug) => {
    const article = await getArticle("latest-posts", slug);
    const text = JSON.stringify(article?.body);
    expect(text.length).toBeGreaterThan(1500);
  });

  it("are all reachable as /blogs/<blog>/<article> pages", async () => {
    const params = await getArticleParams();
    expect(params).toHaveLength(13);
    expect(params.every((p) => p.blog === "latest-posts")).toBe(true);
  });

  it("contain no links or images that depend on Shopify", () => {
    for (const file of readdirSync(articlesDir).filter((f) => f.endsWith(".mdoc"))) {
      const text = readFileSync(path.join(articlesDir, file), "utf8");
      expect(text, file).not.toMatch(/myshopify\.com|cdn\.shopify\.com|mascotspincontrol\.in\/cdn/);
      expect(text, file).not.toMatch(/\]\(%20/); // encoded space before a URL breaks the link
    }
  });
});

describe("CMS: editors can add blog posts", () => {
  const slug = "zz-test-post-added-from-the-cms";
  const file = path.join(articlesDir, `${slug}.mdoc`);

  afterAll(() => rmSync(file, { force: true }));

  it("defines a Blog posts collection with the fields the site shows", () => {
    const articles = keystaticConfig.collections!.articles;
    expect(articles.label).toBe("Blog posts");
    expect(Object.keys(articles.schema)).toEqual(
      expect.arrayContaining(["title", "blog", "publishedAt", "author", "image", "excerpt", "body", "published"]),
    );
  });

  it("shows a newly saved post first on its blog, and hides it when unpublished", async () => {
    // Exactly what Keystatic writes when an editor creates a post and clicks Save.
    const entry = (published: boolean) => `---
title: Test post added from the CMS
blog: latest-posts
publishedAt: "2099-01-01"
author: Marketing Team
image: /images/articles/beyond-beauty-unmasking-the-science-of-effective-skincare/image.jpg
excerpt: A **new** post written in the CMS.
tags: []
published: ${published}
seo:
  title: ""
  description: ""
---
Body text written in the editor.
`;
    writeFileSync(file, entry(true));
    const blog = await getBlog("latest-posts");
    expect(blog!.articles[0]).toMatchObject({ slug, title: "Test post added from the CMS", author: "Marketing Team" });
    expect((await getArticleParams()).some((p) => p.article === slug)).toBe(true);

    writeFileSync(file, entry(false));
    expect((await getBlog("latest-posts"))!.articles.some((a) => a.slug === slug)).toBe(false);
  });
});
