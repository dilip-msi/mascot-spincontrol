import { sectionClass, str, type SectionProps } from "./utils";

/** A centred section title with optional text below it. */
export function FeaturedTextSection({ value: v }: SectionProps) {
  const heading = str(v.heading);
  return (
    <section className={sectionClass(v)} style={{ paddingBottom: 0 }}>
      <div className="container">
        {heading ? <h2 className="section-heading" style={{ marginBottom: str(v.text) ? 16 : 0 }}>{heading}</h2> : null}
        {str(v.text) ? <p style={{ textAlign: "center", margin: 0 }}>{str(v.text)}</p> : null}
      </div>
    </section>
  );
}
