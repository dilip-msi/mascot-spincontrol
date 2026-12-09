import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { CollectionBrowser } from "@/components/collection/collection-browser";
import { section, sectionHeading, visuallyHidden } from "@/components/ui/styles";
import { cn } from "@/lib/cn";
import { getCollection, getCollectionCards, getCollectionSlugs } from "@/lib/content";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";

// Only the handles that exist in the CMS are built; any other URL is a 404.
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getCollectionSlugs()).map((handle) => ({ handle }));
}

export async function generateMetadata({ params }: PageProps<"/collections/[handle]">): Promise<Metadata> {
  const { handle } = await params;
  const collection = await getCollection(handle);
  if (!collection) return {};
  return pageMetadata({ path: `/collections/${handle}`, title: collection.seo.title || collection.title, description: collection.seo.description || collection.autoDescription });
}

export default async function CollectionPage({ params }: PageProps<"/collections/[handle]">) {
  const { handle } = await params;
  const [collection, slugs] = await Promise.all([getCollection(handle), getCollectionSlugs()]);
  if (!collection) notFound();
  // "Browse collections" in the side panel: every published collection, A-Z (live).
  const collections = (await getCollectionCards(slugs))
    .map(({ slug, title }) => ({ slug, title }))
    .sort((a, b) => a.title.localeCompare(b.title, "en", { sensitivity: "base" }) || a.slug.localeCompare(b.slug));

  return (
    <section className={cn(section, "pb-8 md:pb-[72px]")}>
      <JsonLd data={breadcrumbJsonLd([{ name: collection.title, path: `/collections/${handle}` }])} />
      {/* The live theme shows this fixed heading above every collection. As a <p>
          it has no heading letter-spacing on desktop. The collection's own
          description is not shown (the live collection header is switched off). */}
      <p className={cn(sectionHeading, "mb-0 font-heading uppercase md:mb-0 md:tracking-[normal]")}>Marketing Claims</p>
      <h1 className={visuallyHidden}>{collection.title}</h1>
      <CollectionBrowser
        slug={handle}
        services={collection.services}
        collections={collections}
        breadcrumbs={
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Product Testing", href: "/collections/product-testing" },
              { label: collection.title },
            ]}
          />
        }
      />
    </section>
  );
}
