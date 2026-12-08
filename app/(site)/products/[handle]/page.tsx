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
import { getRelatedServices, getService, getServiceSlugs } from "@/lib/content";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";
import { InquireLink } from "@/components/forms/inquire-link";

/** Image column and an info column; stacked on phones. */
const productGrid =
  "mx-auto grid max-w-page grid-cols-[1fr] items-start gap-8 md:grid-cols-[minmax(0,808px)_minmax(0,360px)]";

const inquireButton = cn(button, buttonInquire, "text-[14px]");

// Only the handles that exist in the CMS are built; any other URL is a 404.
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getServiceSlugs()).map((handle) => ({ handle }));
}

export async function generateMetadata({
  params,
}: PageProps<"/products/[handle]">): Promise<Metadata> {
  const { handle } = await params;
  const service = await getService(handle);
  if (!service) return {};
  return pageMetadata({
    path: `/products/${handle}`,
    title: service.seo.title || service.title,
    description: service.seo.description || service.summary || service.autoDescription,
    image: service.images.find(Boolean),
  });
}

export default async function ServicePage({
  params,
}: PageProps<"/products/[handle]">) {
  const { handle } = await params;
  const [service, related] = await Promise.all([
    getService(handle),
    getRelatedServices(handle),
  ]);
  if (!service) notFound();
  const images = service.images.filter((src): src is string => Boolean(src));

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: service.title, path: `/products/${handle}` }])} />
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
              items={[
                { label: "Home", href: "/" },
                { label: "Products", href: "/pages/product-testing" },
                { label: service.title },
              ]}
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
