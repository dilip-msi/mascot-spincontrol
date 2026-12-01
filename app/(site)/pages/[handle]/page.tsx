import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs, type Crumb } from "@/components/ui/breadcrumbs";
import { RichText } from "@/components/ui/rich-text";
import { hasPageHeader, Sections } from "@/components/sections";
import { getPage, getPageSlugs } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

// Only the handles that exist in the CMS are built; any other URL is a 404.
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getPageSlugs()).map((handle) => ({ handle }));
}

export async function generateMetadata({ params }: PageProps<"/pages/[handle]">): Promise<Metadata> {
  const { handle } = await params;
  const page = await getPage(handle);
  if (!page) return {};
  return pageMetadata({ path: `/pages/${handle}`, title: page.seo.title || page.title, description: page.seo.description });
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

  // The page places its breadcrumb/title itself (e.g. About Us: banner, breadcrumb, content).
  if (hasPageHeader(page.sections)) {
    return (
      <>
        <Sections blocks={page.sections} context={context} />
        {hasBody ? (
          <section className="section">
            <div className="container">
              <RichText content={page.body} />
            </div>
          </section>
        ) : null}
      </>
    );
  }

  return (
    <>
      {before ? <Sections blocks={page.sections} context={context} /> : null}
      {/* With no body text the first section follows the title directly (live spacing). */}
      <section className="section" style={!hasBody && !before && page.sections.length > 0 ? { paddingBottom: 0 } : undefined}>
        <div className="container">
          <div className="page-crumbs">
            <Breadcrumbs items={crumbs} />
          </div>
          {page.showTitle ? <h1 className="page-title">{page.title}</h1> : <h1 className="visually-hidden">{page.title}</h1>}
          <RichText content={page.body} />
        </div>
      </section>
      {!before ? <Sections blocks={page.sections} context={context} /> : null}
    </>
  );
}
