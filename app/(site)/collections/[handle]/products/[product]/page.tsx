import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
import { ServiceView, serviceMetadata } from "@/components/product/service-view";
import { getCollection, getCollectionSlugs } from "@/lib/content";

/*
 * /collections/<collection>/products/<test>: the address the live site uses
 * when a test is opened from a collection grid. Same page as /products/<test>,
 * with the collection in the breadcrumb.
 * Every test of every collection is built ahead. Old links whose collection is
 * gone or no longer holds the test are sent to /products/<test> (404 if unknown).
 */
export async function generateStaticParams() {
  const slugs = await getCollectionSlugs();
  const all = await Promise.all(
    slugs.map(async (handle) => {
      const collection = await getCollection(handle);
      return (collection?.services ?? []).map((s) => ({ handle, product: s.slug }));
    }),
  );
  return all.flat();
}

export async function generateMetadata({
  params,
}: PageProps<"/collections/[handle]/products/[product]">): Promise<Metadata> {
  return serviceMetadata((await params).product);
}

export default async function CollectionServicePage({
  params,
}: PageProps<"/collections/[handle]/products/[product]">) {
  const { handle, product } = await params;
  const collection = await getCollection(handle);
  if (!collection || !collection.services.some((s) => s.slug === product)) {
    permanentRedirect(`/products/${product}`);
  }
  return <ServiceView handle={product} collection={{ slug: collection.slug, title: collection.title }} />;
}
