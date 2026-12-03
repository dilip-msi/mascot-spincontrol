import Link from "next/link";
import { ServiceCard } from "@/components/cards/service-card";
import { Carousel } from "@/components/ui/carousel";
import { buttonRow, sectionHeading, textLink } from "@/components/ui/styles";
import { getCollectionPreview } from "@/lib/content";
import { cn } from "@/lib/cn";
import { num, sectionClass, str, type SectionProps } from "./utils";

/** Carousel of one collection's services (homepage "Best Sellers"). */
export async function FeaturedCollectionSection({ value: v }: SectionProps) {
  const heading = str(v.heading);
  const preview = await getCollectionPreview(str(v.collection), num(v.limit, 8));
  if (!preview) return null;
  // Live "Best Sellers": 300px cards from x=64, the row bleeds off the right edge.
  return (
    <section className={cn(sectionClass(v), "px-0")}>
      <h2 className={sectionHeading}>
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
      <div className={cn(buttonRow, "mt-[34px]")}>
        <Link href={`/collections/${preview.slug}`} className={textLink}>
          View collection
        </Link>
      </div>
    </section>
  );
}
