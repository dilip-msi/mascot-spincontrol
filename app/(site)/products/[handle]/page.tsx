import type { Metadata } from "next";
import { ServiceView, serviceMetadata } from "@/components/product/service-view";
import { getServiceSlugs } from "@/lib/content";

// Only the handles that exist in the CMS are built; any other URL is a 404.
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getServiceSlugs()).map((handle) => ({ handle }));
}

export async function generateMetadata({
  params,
}: PageProps<"/products/[handle]">): Promise<Metadata> {
  return serviceMetadata((await params).handle);
}

export default async function ServicePage({
  params,
}: PageProps<"/products/[handle]">) {
  return <ServiceView handle={(await params).handle} />;
}
