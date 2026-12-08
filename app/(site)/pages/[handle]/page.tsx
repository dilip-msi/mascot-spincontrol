import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs, type Crumb } from "@/components/ui/breadcrumbs";
import { RichText } from "@/components/ui/rich-text";
import { hasPageHeader, Sections } from "@/components/sections";
import { container, pageCrumbs, pageTitle, section, visuallyHidden } from "@/components/ui/styles";
import { cn } from "@/lib/cn";
import { getPage, getPageSlugs } from "@/lib/content";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";

// Only the handles that exist in the CMS are built; any other URL is a 404.
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getPageSlugs()).map((handle) => ({ handle }));
}

export async function generateMetadata({ params }: PageProps<"/pages/[handle]">): Promise<Metadata> {
  const { handle } = await params;
  const page = await getPage(handle);
  if (!page) return {};
  return pageMetadata({ path: `/pages/${handle}`, title: page.seo.title || page.title, description: page.seo.description || page.autoDescription });
}

export default async function ContentPage({ params }: PageProps<"/pages/[handle]">) {
  const { handle } = await params;
  const page = await getPage(handle);
  if (!page) notFound();

  const crumbs: Crumb[] = [{ label: "Home", href: "/" }];
  if (page.breadcrumbParent.label) {
    crumbs.push({ label: page.breadcrumbParent.label, href: page.breadcrumbParent.href || undefined });
  }
  crumbs.push({ label: page.title });

  const before = page.sectionsPosition === "before";
  // Markdoc renders an empty body as an <article> with no children.
  const body = page.body as { children?: unknown[] } | null;
  const hasBody = Boolean(body?.children?.length);

  const context = { title: page.title, crumbs };
  const structuredData = (
    <JsonLd
      data={breadcrumbJsonLd([
        ...(page.breadcrumbParent.label && page.breadcrumbParent.href
          ? [{ name: page.breadcrumbParent.label, path: page.breadcrumbParent.href }]
          : []),
        { name: page.title, path: `/pages/${handle}` },
      ])}
    />
  );

  // The page places its breadcrumb/title itself (e.g. About Us: banner, breadcrumb, content).
  if (hasPageHeader(page.sections)) {
    return (
      <>
        {structuredData}
        <Sections blocks={page.sections} context={context} />
        {hasBody ? (
          <section className={section}>
            <div className={container}>
              <RichText content={page.body} />
            </div>
          </section>
        ) : null}
      </>
    );
  }

  return (
    <>
      {structuredData}
      {before ? <Sections blocks={page.sections} context={context} /> : null}
      {/* With no body text the first section follows the title directly (live spacing). */}
      <section className={cn(section, !hasBody && !before && page.sections.length > 0 && "pb-0")}>
        <div className={container}>
          <div className={pageCrumbs}>
            <Breadcrumbs items={crumbs} />
          </div>
          {page.showTitle ? (
            <h1 className={pageTitle}>{page.title}</h1>
          ) : before && bannerTitleFirst(page.sections) ? null : (
            <h1 className={visuallyHidden}>{page.title}</h1>
          )}
          <RichText content={page.body} className="rich-text rich-text--page" />
        </div>
      </section>
      {!before ? <Sections blocks={page.sections} context={context} /> : null}
    </>
  );
}

/** The first section is a banner with its own title, which then serves as the page heading. */
function bannerTitleFirst(blocks: unknown): boolean {
  const first = Array.isArray(blocks) ? (blocks[0] as { discriminant?: string; value?: { heading?: string } }) : undefined;
  return first?.discriminant === "heroBanner" && Boolean(first.value?.heading);
}
