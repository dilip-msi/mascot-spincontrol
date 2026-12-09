import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ProductZoom } from "@/components/ui/product-zoom";
import { RichText } from "@/components/ui/rich-text";
import { ServiceCard } from "@/components/cards/service-card";
import {
  button,
  buttonInquire,
  cardGrid,
  container,
  section,
  sectionHeading,
} from "@/components/ui/styles";
import { cn } from "@/lib/cn";
import { getRelatedServices, getService } from "@/lib/content";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";
import { InquireLink } from "@/components/forms/inquire-link";

/** Image column and an info column; stacked on phones. */
const productGrid =
  "mx-auto grid max-w-page grid-cols-[1fr] items-start gap-8 md:grid-cols-[minmax(0,808px)_minmax(0,360px)]";

const inquireButton = cn(button, buttonInquire, "text-[14px]");

/** Metadata for a test page at either address: Google is always pointed at /products/<test>. */
export async function serviceMetadata(handle: string): Promise<Metadata> {
  const service = await getService(handle);
  if (!service) return {};
  return pageMetadata({
    path: `/products/${handle}`,
    title: service.seo.title || service.title,
    description: service.seo.description || service.summary || service.autoDescription,
    image: service.images.find(Boolean),
  });
}

/**
 * A test page. It opens at two addresses, as on the live Shopify site:
 *  - /products/<test>: breadcrumb "Home • Products • <test>";
 *  - /collections/<collection>/products/<test> (links in a collection grid):
 *    breadcrumb "Home • Collections • <collection> • <test>".
 */
export async function ServiceView({
  handle,
  collection,
}: {
  handle: string;
  collection?: { slug: string; title: string };
}) {
  const [service, related] = await Promise.all([
    getService(handle),
    getRelatedServices(handle),
  ]);
  if (!service) notFound();
  const images = service.images.filter((src): src is string => Boolean(src));
  const path = collection ? `/collections/${collection.slug}/products/${handle}` : `/products/${handle}`;
  const trail: { label: string; href?: string }[] = collection
    ? [
        { label: "Home", href: "/" },
        { label: "Collections", href: "/collections" },
        { label: collection.title, href: `/collections/${collection.slug}` },
        { label: service.title },
      ]
    : [
        { label: "Home", href: "/" },
        { label: "Products", href: "/pages/product-testing" },
        { label: service.title },
      ];

  return (
    <>
      <JsonLd data={breadcrumbJsonLd(trail.slice(1).map((c) => ({ name: c.label, path: c.href ?? path })))} />
      <section className={section}>
        <div className={productGrid}>
          <div>
            {images.map((src, i) => (
              <ProductZoom
                key={i}
                src={src}
                alt={i === 0 ? service.title : ""}
                priority={i === 0}
                // Live phones: the picture is inset to 310px of a 390px screen.
                className={cn(
                  "mx-auto max-w-[calc(100%-48px)] md:max-w-none",
                  i > 0 && "mt-4",
                )}
              />
            ))}
          </div>
          <div className="pt-[11px] md:pt-0">
            <Breadcrumbs
              variant="theme"
              // Live: hidden on phones; rows 16px tall, 8px apart, title 58px below the first row.
              className="hidden gap-2 leading-[16px] md:mb-[18px] md:flex"
              items={trail}
            />
            <h1 className="mb-[26px] text-[22px] leading-[27.5px] tracking-[0.55px] md:mb-[25px] md:text-[28px] md:leading-[35px] md:tracking-[0.7px]">
              {service.title}
            </h1>
            {/* Replaces Shopify's quote app: sends the visitor to the contact form. */}
            <InquireLink service={service.title} className={inquireButton} />
            <div className="rich-text mt-[29px] text-[15px] leading-[22.5px] md:mt-[28px] md:text-[16px] md:leading-[24px]">
              <RichText content={service.body} />
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 ? (
        <section className={section}>
          <div className={container}>
            <h2 className={sectionHeading}>You may also like</h2>
            <div className={cardGrid}>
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
