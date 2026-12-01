import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { RichText } from "@/components/ui/rich-text";
import { ServiceCard } from "@/components/cards/service-card";
import { cardGrid, containerWide, section, sectionHeading, visuallyHidden } from "@/components/ui/styles";
import { cn } from "@/lib/cn";
import { getCollection, getCollectionSlugs } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

// Only the handles that exist in the CMS are built; any other URL is a 404.
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getCollectionSlugs()).map((handle) => ({ handle }));
}

export async function generateMetadata({ params }: PageProps<"/collections/[handle]">): Promise<Metadata> {
  const { handle } = await params;
  const collection = await getCollection(handle);
  if (!collection) return {};
  return pageMetadata({ path: `/collections/${handle}`, title: collection.seo.title || collection.title, description: collection.seo.description });
}

export default async function CollectionPage({ params }: PageProps<"/collections/[handle]">) {
  const { handle } = await params;
  const collection = await getCollection(handle);
  if (!collection) notFound();

  return (
    <section className={section}>
      <div className={containerWide}>
        {/* The live theme shows this fixed heading above every collection. As a <p>
            it has no heading letter-spacing on desktop. */}
        <p className={cn(sectionHeading, "mb-12 font-heading uppercase md:mb-12 md:tracking-[normal]")}>
          Marketing Claims
        </p>
        <Breadcrumbs
          items={[{ label: "Home", href: "/" }, { label: "Product Testing", href: "/collections/product-testing" }, { label: collection.title }]}
        />
        <h1 className={visuallyHidden}>{collection.title}</h1>
        {collection.description ? (
          <div className="rich-text mb-8">
            <RichText content={collection.description} />
          </div>
        ) : null}
        <div className={cardGrid}>
          {collection.services.map((s) => (
            <ServiceCard key={s.slug} service={s} />
          ))}
        </div>
      </div>
    </section>
  );
}
