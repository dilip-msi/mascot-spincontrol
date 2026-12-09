import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/seo/json-ld";
import { container, section, sectionHeading } from "@/components/ui/styles";
import { cn } from "@/lib/cn";
import { getCollectionCards, getCollectionSlugs } from "@/lib/content";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata({ path: "/collections", title: "Collections" });
}

/**
 * /collections: every visible collection, A–Z (same list as the Browse panel),
 * each with its "Picture on the Collections page", as square tiles with the title
 * over the picture (live theme "featured grid": 4 across, 2 on phones, a 20%
 * black layer so the white title stands out).
 */
export default async function CollectionsPage() {
  const cards = (await getCollectionCards(await getCollectionSlugs())).sort((a, b) =>
    a.title.localeCompare(b.title, "en", { sensitivity: "base" }) || a.slug.localeCompare(b.slug),
  );
  return (
    <section className={section}>
      <JsonLd data={breadcrumbJsonLd([{ name: "Collections", path: "/collections" }])} />
      <div className={container}>
        <h1 className={sectionHeading}>Collections</h1>
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-[27px]">
          {cards.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/collections/${c.slug}`}
                className="relative grid aspect-square place-items-center overflow-hidden bg-[#f2f2f2] text-white"
              >
                {c.tileImage || c.image ? (
                  // eslint-disable-next-line @next/next/no-img-element -- images are pre-sized at import
                  <img src={(c.tileImage || c.image)!} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
                ) : null}
                <span className="absolute inset-0 bg-black/20" aria-hidden="true" />
                <h2
                  className={cn(
                    "relative px-3 text-center font-heading",
                    "text-[18px] leading-[24px] md:text-[24px] md:leading-[30px]",
                  )}
                >
                  {c.title}
                </h2>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
