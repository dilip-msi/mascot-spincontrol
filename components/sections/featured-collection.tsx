import Link from "next/link";
import { ServiceCard } from "@/components/cards/service-card";
import { Carousel } from "@/components/ui/carousel";
import { getCollectionPreview } from "@/lib/content";
import { num, sectionClass, str, type SectionProps } from "./utils";

/** Carousel of one collection's services (homepage "Best Sellers"). */
export async function FeaturedCollectionSection({ value: v }: SectionProps) {
  const heading = str(v.heading);
  const preview = await getCollectionPreview(str(v.collection), num(v.limit, 8));
  if (!preview) return null;
  // Live "Best Sellers": 300px cards from x=64, the row bleeds off the right edge.
  return (
    <section className={sectionClass(v)} style={{ paddingInline: 0 }}>
      <h2 className="section-heading">
        <Link href={`/collections/${preview.slug}`}>{heading ?? preview.title}</Link>
      </h2>
      <Carousel
        label={heading ?? preview.title}
        perView={4}
        perViewMobile={2}
        itemWidth={300}
        itemWidthMobile="calc((100% - 48px) / 2)"
        trackPadding={64}
        variant="theme"
      >
        {preview.services.map((s) => (
          <ServiceCard key={s.slug} service={s} />
        ))}
      </Carousel>
      <div className="button-row" style={{ marginTop: 34 }}>
        <Link href={`/collections/${preview.slug}`} className="text-link">
          View collection
        </Link>
      </div>
    </section>
  );
}
