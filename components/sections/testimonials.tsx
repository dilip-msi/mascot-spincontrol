import type { Testimonial } from "@/components/cards/testimonial-card";
import { TestimonialsCarousel } from "./testimonials-carousel";
import { rows, str, type SectionProps } from "./utils";

/** Client testimonials carousel (replaces the Reputon app). */
export function TestimonialsSection({ value: v }: SectionProps) {
  const heading = str(v.heading);
  const items = rows(v.items) as unknown as Testimonial[];
  return (
    <section className="section">
      {heading ? <h2 className="section-heading">{heading}</h2> : null}
      <div className="testimonials">
        <TestimonialsCarousel items={items} label={heading ?? "Testimonials"} />
        {str(v.buttonLabel) && str(v.buttonLink) ? (
          <div className="button-row" style={{ marginTop: 17 }}>
            <a href={str(v.buttonLink)!} target="_blank" rel="noopener noreferrer" className="testimonials__review">
              {str(v.buttonLabel)}
            </a>
          </div>
        ) : null}
      </div>
    </section>
  );
}
