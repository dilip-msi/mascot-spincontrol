import Link from "next/link";

export type ServiceCardData = {
  slug: string;
  title: string;
  image: string | null;
  summary?: string;
};

/** Class lists for a service card; the search results reuse them for their cards. */
export const serviceCardStyles = {
  card: "block text-center",
  media: "aspect-[1] overflow-hidden bg-light",
  image: "size-full object-cover",
  // 16px on phones too (live).
  title: "mt-3 font-body text-[16px] leading-[24px] tracking-[0]",
};

export function ServiceCard({ service }: { service: ServiceCardData }) {
  return (
    <Link href={`/products/${service.slug}`} className={serviceCardStyles.card}>
      <div className={serviceCardStyles.media}>
        {service.image ? (
          // eslint-disable-next-line @next/next/no-img-element -- images are pre-sized at import
          <img src={service.image} alt="" loading="lazy" className={serviceCardStyles.image} />
        ) : null}
      </div>
      <h3 className={serviceCardStyles.title}>{service.title}</h3>
    </Link>
  );
}
