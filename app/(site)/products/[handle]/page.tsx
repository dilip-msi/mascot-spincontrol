import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { RichText } from "@/components/ui/rich-text";
import { ServiceCard } from "@/components/cards/service-card";
import { getRelatedServices, getService, getServiceSlugs } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

// Only the handles that exist in the CMS are built; any other URL is a 404.
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getServiceSlugs()).map((handle) => ({ handle }));
}

export async function generateMetadata({ params }: PageProps<"/products/[handle]">): Promise<Metadata> {
  const { handle } = await params;
  const service = await getService(handle);
  if (!service) return {};
  return pageMetadata({
    path: `/products/${handle}`,
    title: service.seo.title || service.title,
    description: service.seo.description || service.summary,
    image: service.images.find(Boolean),
  });
}

export default async function ServicePage({ params }: PageProps<"/products/[handle]">) {
  const { handle } = await params;
  const [service, related] = await Promise.all([getService(handle), getRelatedServices(handle)]);
  if (!service) notFound();
  const images = service.images.filter((src): src is string => Boolean(src));

  return (
    <>
      <section className="section">
        <div className="product">
          <div className="product__media">
            {images.map((src, i) => (
              // eslint-disable-next-line @next/next/no-img-element -- images are pre-sized at import
              <img key={i} src={src} alt={i === 0 ? service.title : ""} fetchPriority={i === 0 ? "high" : undefined} />
            ))}
          </div>
          <div>
            <Breadcrumbs
              variant="theme"
              items={[{ label: "Home", href: "/" }, { label: "Products", href: "/pages/product-testing" }, { label: service.title }]}
            />
            <h1 className="product__title">{service.title}</h1>
            {/* Replaces Shopify's quote app: sends the visitor to the contact form. */}
            <Link href={`/pages/contact?service=${encodeURIComponent(service.title)}`} className="button button--inquire">
              Inquire Now
            </Link>
            <div className="product__description rich-text">
              <RichText content={service.body} />
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 ? (
        <section className="section">
          <div className="container">
            <h2 className="section-heading">You may also like</h2>
            <div className="card-grid">
              {related.map((s) => (
                <ServiceCard key={s.slug} service={s} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
