import { Carousel } from "@/components/ui/carousel";
import { num, rows, str, type SectionProps } from "./utils";

/** Client logos, as an autoplaying carousel or a static grid. */
export function LogoGridSection({ value: v }: SectionProps) {
  const heading = str(v.heading);
  const logos = rows(v.logos).filter((l) => str(l.image));
  const items = logos.map((logo, i) => {
    const img = (
      // eslint-disable-next-line @next/next/no-img-element -- small logo assets
      <img src={str(logo.image)!} alt={str(logo.name) ?? ""} loading="lazy" />
    );
    return str(logo.link) ? (
      <a key={i} href={str(logo.link)!} target="_blank" rel="noopener noreferrer">
        {img}
      </a>
    ) : (
      <div key={i}>{img}</div>
    );
  });

  if (v.layout === "grid") {
    return (
      <section className="section">
        {heading ? <h2 className="section-heading">{heading}</h2> : null}
        <div className="container logo-grid">{items}</div>
      </section>
    );
  }

  // Live: 6 logos across the full page width, no gaps, autoplay.
  return (
    <section className="logo-carousel" style={{ padding: "var(--section-y) 0" }}>
      {heading ? <h2 className="section-heading">{heading}</h2> : null}
      <Carousel label={heading ?? "Our clients"} perView={6} perViewMobile={2} gap={0} autoplaySeconds={num(v.autoplaySeconds, 8)} variant="theme">
        {items}
      </Carousel>
    </section>
  );
}
