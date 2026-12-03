import { expect, test, type Page } from "@playwright/test";

/**
 * The blog in a real browser, against the production build: the listing, every
 * post, the links between them, images, redirects and the phone/desktop layout.
 */

const POSTS = [
  ["spf-50-your-skin-s-best-friend-or-just-another-gimmick", "SPF 50: Your Skin’s Best Friend or Just Another Gimmick?"],
  ["beyond-beauty-unmasking-the-science-of-effective-skincare", "Beyond Beauty: Unmasking the Science of Effective Skincare"],
  ["how-clinical-testing-builds-bridges-of-trust-and-boosts-brand-loyalty", "How Clinical Testing Builds Bridges of Trust and Boosts Brand Loyalty"],
  ["weaving-innovation-mascot-spincontrol-indias-role-in-startups-venture-capital-and-clinical-testing", "Weaving Innovation: Mascot Spincontrol India's Role in Startups, Venture Capital, and Clinical Testing"],
  ["why-cosmetic-safety-testing-matters-for-your-brand-and-your-customers", "Why Cosmetic Safety Testing Matters For Your Brand And Your Customers"],
  ["is-cruelty-free-testing-the-future-of-beauty-and-personal-care-products", "Is Cruelty Free testing the Future of Beauty and Personal Care Products?"],
  ["the-ultimate-guide-to-in-vivo-testing", "The Ultimate Guide to In-Vivo Testing"],
  ["the-ultimate-guide-to-in-vitro-testing", "The Ultimate Guide to In-Vitro Testing"],
  ["how-to-effectively-market-your-beauty-products-clinical-trial-results", "How to Effectively Market Your Beauty Product's Clinical Trial Results"],
  ["common-misconceptions-about-cosmetic-clinical-trials-debunked", "Common Misconceptions About Cosmetic Clinical Trials, Debunked"],
  ["the-role-of-technology-in-modern-cosmetic-clinical-trials", "The Role of Technology in Modern Cosmetic Clinical Trials"],
  ["understanding-the-importance-of-consumer-testing-in-cosmetic-clinical-trials", "Understanding The Importance of Consumer Testing in Cosmetic Clinical Trials"],
  ["the-benefits-of-conducting-clinical-trials-for-beauty-brands", "The Benefits of Conducting Clinical Trials for Beauty Brands"],
] as const;

const LISTING = "/blogs/latest-posts";

/** The listing's post cards, in page order. */
const cards = (page: Page) => page.locator("main article").filter({ has: page.getByRole("link", { name: "Continue reading" }) });

/** Scrolls through the page so lazy images load. */
async function loadAllImages(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 50));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForFunction(() => [...document.images].every((img) => img.complete));
}

test.describe("blog listing", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(LISTING);
  });

  test("shows the banner, breadcrumb, title and SEO tags", async ({ page }) => {
    await expect(page).toHaveTitle("Latest Posts | Mascot Spincontrol India Pvt Ltd");
    await expect(page.getByRole("heading", { level: 1, name: "Latest Posts" })).toBeVisible();
    await expect(page.locator("main").getByText("Blogs", { exact: true })).toBeVisible();
    const crumbs = page.getByRole("navigation", { name: "Breadcrumb" });
    await expect(crumbs.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
    await expect(crumbs).toContainText("Latest Posts");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/blogs\/latest-posts$/);
  });

  test("lists all 13 posts newest first, each with date, author and excerpt", async ({ page }) => {
    await expect(cards(page)).toHaveCount(POSTS.length);
    // Page order is chronological at every width, so screen readers and keyboard focus follow it.
    expect(await cards(page).locator("h3").allInnerTexts()).toEqual(POSTS.map(([, title]) => title));
    for (const card of await cards(page).all()) {
      await expect(card.locator("time")).toHaveText(/^\w+ \d{1,2}, \d{4}$/);
      await expect(card).toContainText("Written by");
    }
  });

  test("keeps bold text in excerpts", async ({ page }) => {
    const card = cards(page).filter({ hasText: "Why Cosmetic Safety Testing" });
    await expect(card.locator("strong")).toHaveText("Introduction");
  });

  test("loads every image and reserves its space before loading", async ({ page }) => {
    for (const img of await page.locator("main article img").all()) {
      await expect(img).toHaveAttribute("width", /\d+/);
      await expect(img).toHaveAttribute("height", /\d+/);
    }
    await loadAllImages(page);
    const broken = await page.evaluate(() => [...document.querySelectorAll("main img")].filter((i) => !(i as HTMLImageElement).naturalWidth).map((i) => i.getAttribute("src")));
    expect(broken).toEqual([]);
  });

  test("does not scroll sideways", async ({ page }) => {
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("lays posts out in aligned rows of three on desktop and one column on phones", async ({ page, isMobile }) => {
    await loadAllImages(page);
    const boxes = await Promise.all((await cards(page).all()).map((c) => c.boundingBox()));
    if (isMobile) {
      expect(new Set(boxes.map((b) => Math.round(b!.x))).size).toBe(1);
      for (let i = 1; i < boxes.length; i++) expect(boxes[i]!.y).toBeGreaterThan(boxes[i - 1]!.y);
    } else {
      // Each row of three starts at the same y and has the same height.
      const [p1, p2, p3, p4, p5, p6] = boxes.slice(0, 6).map((b) => b!);
      for (const row of [[p1, p2, p3], [p4, p5, p6]]) {
        expect(new Set(row.map((b) => Math.round(b.y))).size).toBe(1);
        expect(new Set(row.map((b) => Math.round(b.height))).size).toBe(1);
      }
      expect(p1.x).toBeLessThan(p2.x);
      expect(p2.x).toBeLessThan(p3.x);
      expect(Math.round(p4.x)).toBe(Math.round(p1.x));
      expect(p4.y).toBeGreaterThan(p1.y + p1.height);
    }
  });

  test("opens a post from its title, image and 'Continue reading'", async ({ page }) => {
    const [slug, title] = POSTS[1];
    const card = cards(page).filter({ hasText: title });
    for (const link of [card.locator("h3 a"), card.locator("img").locator(".."), card.getByRole("link", { name: "Continue reading" })]) {
      await expect(link).toHaveAttribute("href", `${LISTING}/${slug}`);
    }
    await card.locator("h3 a").click();
    await expect(page).toHaveURL(new RegExp(`${LISTING}/${slug}$`));
    await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
  });
});

test.describe("blog posts", () => {
  for (const [slug, title] of POSTS) {
    test(`${slug} shows its image, title, date, author and full text`, async ({ page }) => {
      const response = await page.goto(`${LISTING}/${slug}`);
      expect(response?.status()).toBe(200);
      await expect(page).toHaveTitle(`${title} | Mascot Spincontrol India Pvt Ltd`);
      await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
      await expect(page.locator("main time").first()).toHaveText(/^\w+ \d{1,2}, \d{4}$/);
      await expect(page.locator("main")).toContainText("Written by");
      expect((await page.locator(".rich-text").first().innerText()).length).toBeGreaterThan(1500);
      const image = page.locator("main img").first();
      await expect(image).toBeVisible();
      expect(await image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    });
  }

  // As on live: a post in the middle of the list shows 3 others (older, newest, newer).
  test("'Continue reading' links to three other posts that exist", async ({ page, request }) => {
    await page.goto(`${LISTING}/${POSTS[5][0]}`);
    const section = page.locator("section").filter({ has: page.getByRole("heading", { name: "Continue reading" }) });
    const hrefs = await section.locator("h3 a").evaluateAll((links) => links.map((a) => a.getAttribute("href")));
    expect(hrefs).toHaveLength(3);
    for (const href of hrefs) {
      expect(href).not.toContain(POSTS[5][0]);
      expect((await request.get(href!)).status()).toBe(200);
    }
  });

  test("links inside posts lead to working pages", async ({ page, request }) => {
    const internal = new Set<string>();
    for (const [slug] of POSTS) {
      await page.goto(`${LISTING}/${slug}`);
      for (const href of await page.locator(".rich-text a").evaluateAll((links) => links.map((a) => a.getAttribute("href") ?? ""))) {
        expect(href, `link in ${slug}`).toMatch(/^(\/|https?:\/\/|mailto:)/);
        expect(href, `link in ${slug}`).not.toMatch(/myshopify\.com|%20/);
        if (href.startsWith("/")) internal.add(href);
      }
    }
    for (const href of internal) expect((await request.get(href)).status(), href).toBe(200);
  });

  test("offers share links for the post", async ({ page }) => {
    await page.goto(`${LISTING}/${POSTS[0][0]}`);
    await expect(page.locator('main a[href*="facebook.com/sharer"]')).toHaveCount(1);
  });
});

test.describe("blog redirects and missing pages", () => {
  test("/blogs goes to Latest Posts", async ({ page }) => {
    await page.goto("/blogs");
    await expect(page).toHaveURL(/\/blogs\/latest-posts$/);
  });

  test("an empty blog says so", async ({ page }) => {
    const response = await page.goto("/blogs/faq");
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1, name: "FAQ" })).toBeVisible();
    await expect(page.getByText("No articles found.")).toBeVisible();
  });

  test("unknown posts and blogs are 404 pages", async ({ request }) => {
    expect((await request.get(`${LISTING}/no-such-post`)).status()).toBe(404);
    expect((await request.get("/blogs/no-such-blog")).status()).toBe(404);
  });
});
