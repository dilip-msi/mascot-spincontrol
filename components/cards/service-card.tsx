import Link from "next/link";

export type ServiceCardData = {
  slug: string;
  title: string;
  image: string | null;
  summary?: string;
};

export function ServiceCard({ service }: { service: ServiceCardData }) {
  return (
    <Link href={`/products/${service.slug}`} className="service-card">
      <div className="service-card__media">
        {service.image ? (
          // eslint-disable-next-line @next/next/no-img-element -- images are pre-sized at import
          <img src={service.image} alt="" loading="lazy" />
        ) : null}
      </div>
      <h3 className="service-card__title">{service.title}</h3>
    </Link>
  );
}
