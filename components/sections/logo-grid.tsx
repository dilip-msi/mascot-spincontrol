import { Carousel } from "@/components/ui/carousel";
import { section, sectionHeading } from "@/components/ui/styles";
import { cn } from "@/lib/cn";
import { num, rows, str, type SectionProps } from "./utils";

/** Client logos, as an autoplaying carousel or a static grid. */
export function LogoGridSection({ value: v }: SectionProps) {
  const heading = str(v.heading);
  const grid = v.layout === "grid";
  // Carousel logos: 6 across the full page width, no gaps (237×57 each at 1425px);
  // phones: 2 across, inset 16px and 32px apart (163×52 at 390px).
  const imageClass = cn("w-full object-contain", !grid && "aspect-[163/52] md:aspect-[237/57]");
  const logos = rows(v.logos).filter((l) => str(l.image));
  const items = logos.map((logo, i) => {
    const img = (
      // eslint-disable-next-line @next/next/no-img-element -- small logo assets
      <img src={str(logo.image)!} alt={str(logo.name) ?? ""} loading="lazy" className={imageClass} />
    );
    return str(logo.link) ? (
      <a key={i} href={str(logo.link)!} target="_blank" rel="noopener noreferrer">
        {img}
      </a>
    ) : (
      <div key={i}>{img}</div>
    );
  });

  if (grid) {
    return (
      <section className={section}>
        {heading ? <h2 className={sectionHeading}>{heading}</h2> : null}
        {/* Live (Client Logo page): 6 across the full page width, 32px apart (2 across, 16px on phones). */}
        <div className="grid grid-cols-[repeat(2,minmax(0,1fr))] items-center gap-4 md:grid-cols-[repeat(6,minmax(0,1fr))] md:gap-8">
          {items}
        </div>
      </section>
    );
  }

  // Live: 6 logos across the full page width, no gaps, autoplay.
  return (
    <section className="py-(--section-y)">
      {heading ? <h2 className={sectionHeading}>{heading}</h2> : null}
      <Carousel
        label={heading ?? "Our clients"}
        perView={6}
        perViewMobile={2}
        gap={0}
        gapMobile={32}
        trackPadding={0}
        trackPaddingMobile={16}
        autoplaySeconds={num(v.autoplaySeconds, 8)}
        variant="theme"
      >
        {items}
      </Carousel>
    </section>
  );
}
