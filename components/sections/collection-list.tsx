import Link from "next/link";
import { getCollectionCards } from "@/lib/content";
import { rows, sectionClass, str, type SectionProps } from "./utils";

/** Links to collections, as small thumbnails or large tiles. */
export async function CollectionListSection({ value: v }: SectionProps) {
  const heading = str(v.heading);
  const cards = await getCollectionCards(rows(v.collections) as unknown as string[]);
  const tiles = v.style === "tiles";
  return (
    <section className={sectionClass(v)}>
      <div className="container">
        {heading ? <h2 className="section-heading">{heading}</h2> : null}
        <div className={tiles ? "collection-tiles" : "collection-thumbs"}>
          {cards.map((c) => (
            <Link key={c.slug} href={`/collections/${c.slug}`}>
              {c.image ? (
                // eslint-disable-next-line @next/next/no-img-element -- images are pre-sized at import
                <img src={c.image} alt="" loading="lazy" />
              ) : null}
              <h3>{c.title}</h3>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
