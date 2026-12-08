# Mascot Spincontrol website

The company website (mascotspincontrol.in), rebuilt from Shopify as a standalone
Next.js site with no Shopify subscription.

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **CMS:** [Keystatic](https://keystatic.com) at `/keystatic`. Content is stored as files in `content/`.
- **Hosting:** Cloudflare Workers (free plan) via [OpenNext](https://opennext.js.org/cloudflare)

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000, CMS at http://localhost:3000/keystatic
```

| Command | What it does |
|---|---|
| `npm run dev` | Local development server |
| `npm run lint` | ESLint |
| `npm run build` | Next.js production build |
| `npm run preview` | Build for Cloudflare and run it locally (use this to test before deploying) |
| `npm run deploy` | Build and deploy to Cloudflare |

## Project structure

```
app/                         Routes only (Next.js App Router)
  (site)/                    The public website: shared header/footer layout
    page.tsx                 Homepage                      /
    products/[handle]/       Service page                  /products/…
    collections/[handle]/    Collection page               /collections/…
    pages/[handle]/          Content page                  /pages/…
    blogs/[blog]/            Blog listing + articles       /blogs/…
    search/                  Search                        /search
  keystatic/                 CMS admin UI                  /keystatic
  api/keystatic/             CMS API
  global-not-found.tsx       404 page for unknown URLs

components/
  layout/                    Site header, footer, mobile menu, announcement bar
  sections/                  One component per CMS page-section type (+ index.tsx registry)
  cards/                     Service, article and testimonial cards
  ui/                        Reusable building blocks: carousel, slideshow, breadcrumbs, icons, …
    styles.ts                Shared Tailwind class lists (section, container, headings, buttons, grids)
  forms/                     Site forms (contact, brochure, volunteer, pledge, clients) and job applications
  search/                    Client-side search results

cms/                         CMS content model (assembled in keystatic.config.ts)
  collections/               Services, collections, pages, blogs, articles
  singletons/                Homepage, header, footer, announcement bar, site settings
  blocks.ts                  Page-section blocks editors can add to the homepage and pages
  fields.ts                  Shared field helpers

lib/
  content.ts                 Reads content/ at build time for the pages
  actions/                   Server actions that receive form and job-application submissions
  cn.ts                      cn() – joins Tailwind classes (tailwind-merge)
  seo.ts                     Canonical URL and social-sharing tags for each page
  forms.ts                   Form field definitions
  format.ts                  Formatting helpers (dates)

styles/
  globals.css                Tailwind entry: design tokens (@theme), element defaults
                             (@layer base) and the CMS rich-text styles (@layer components)

content/                     Site content, edited through the CMS (YAML + Markdoc)
public/images, public/videos Media uploaded through the CMS
```

### Adding a new page-section type

1. Define its fields in `cms/blocks.ts`.
2. Create its component in `components/sections/` and register it in `components/sections/index.tsx`.
3. Style it with Tailwind classes in the component (reuse the lists in `components/ui/styles.ts`).

### Styling

Tailwind CSS v4, mobile first: un-prefixed classes are phones, `md:` is 768px and up
(the live theme's breakpoint), `lg:` 1024px. Colours, fonts and widths are theme tokens
(`bg-brand`, `font-heading`, `max-w-page`, …) defined in `styles/globals.css`. Exact
measurements from the live site use arbitrary values (`text-[13px]`, `mt-[18px]`); avoid
named text sizes like `text-sm`, which also change the line height. Combine class lists
with `cn()` from `lib/cn.ts`. Text written in the CMS is styled by the `.rich-text` class.

## Rendering on Cloudflare

All pages are generated at build time (`generateStaticParams` + `dynamicParams = false`).
Cache Components (`"use cache"`) is deliberately **off**: it hangs on Cloudflare's free
static-assets cache (see the comment in `next.config.ts`). A CMS save commits to the
repository, and Cloudflare rebuilds the site.

## Environment variables

Put these in `.env.local` locally and in the Cloudflare dashboard for production.
Never commit them.

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL (defaults to https://mascotspincontrol.in) |
| `NEXT_PUBLIC_KEYSTATIC_STORAGE` | `cloud` in production (Keystatic Cloud), unset locally |
| `NEXT_PUBLIC_KEYSTATIC_CLOUD_PROJECT` | Keystatic Cloud project, e.g. `team/project` |
| `FORM_EMAIL_TO` | Where website form submissions go (in `wrangler.jsonc` → `vars`; testing: dilip@…, production: info@…) |
| `CAREERS_EMAIL_TO` | Where job applications go, résumé attached (testing: dilip@…, production: hr@…) |
| `FORM_EMAIL_FROM` | Sender address on the domain verified in Resend (website@notify.mascotspincontrol.in) |
| `RESEND_API_KEY` | Secret. Resend API key (`.env.local` locally, `npx wrangler secret put RESEND_API_KEY` on Cloudflare) |

Email is sent through **Resend** (web API, `lib/email.ts`) from `notify.mascotspincontrol.in`, a subdomain
verified in Resend with its own DNS records, so the root domain's Outlook / Microsoft 365 mail records are never
touched. Without `RESEND_API_KEY` the forms show "couldn't be sent" (nothing is emailed).
