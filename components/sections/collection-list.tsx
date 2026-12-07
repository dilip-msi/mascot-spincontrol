import Link from "next/link";
import { cn } from "@/lib/cn";
import { container, sectionHeading } from "@/components/ui/styles";
import { getCollectionCards } from "@/lib/content";
import { rows, sectionClass, str, type SectionProps } from "./utils";

/*
 * Thumbnails (homepage "Marketing Claims"). Live: one row of equal columns up to
 * 144px, 32px apart; each picture is as wide as its column and the content sits at
 * the bottom of the row. Phones: two columns 16px apart, the odd one left-aligned.
 */
const thumbs = {
  list: "grid grid-cols-[repeat(2,minmax(0,1fr))] gap-4 md:grid-flow-col md:auto-cols-[minmax(0,144px)] md:grid-cols-none md:justify-center md:gap-8",
  link: "flex flex-col justify-end text-center",
  image: "mb-[11px] aspect-square w-full object-cover",
  title:
    "-mb-1 min-h-[45px] text-[18px] leading-[24px] tracking-[0.45px] md:mb-0 md:min-h-0 md:text-[20px] md:leading-[26.67px] md:tracking-[0.5px]",
};

/** Large square tiles: 3 across (2 on phones). Live leaves a tall gap under each title (Product Testing). */
const tiles = {
  list: "grid grid-cols-[repeat(2,minmax(0,1fr))] gap-x-4 gap-y-3 md:grid-cols-[repeat(3,minmax(0,1fr))] md:gap-8",
  link: "text-center",
  image: "mb-3 aspect-square w-full object-cover",
  title: "min-h-[45px] text-[18px] leading-[24px] md:min-h-0 md:pb-[52px] md:text-[20px] md:leading-[26.67px]",
};

/** Links to collections, as small thumbnails or large tiles. */
export async function CollectionListSection({ value: v }: SectionProps) {
  const heading = str(v.heading);
  const cards = await getCollectionCards(rows(v.collections) as unknown as string[]);
  const styles = v.style === "tiles" ? tiles : thumbs;
  return (
    <section className={sectionClass(v)}>
      <div className={container}>
        {heading ? <h2 className={cn(sectionHeading, "mb-[26px]")}>{heading}</h2> : null}
        <div className={styles.list}>
          {cards.map((c) => (
            <Link key={c.slug} href={`/collections/${c.slug}`} className={styles.link}>
              {c.image ? (
                // eslint-disable-next-line @next/next/no-img-element -- images are pre-sized at import
                <img src={c.image} alt="" loading="lazy" className={styles.image} />
              ) : null}
              <h3 className={styles.title}>{c.title}</h3>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
