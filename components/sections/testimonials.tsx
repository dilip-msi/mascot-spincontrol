import type { Testimonial } from "@/components/cards/testimonial-card";
import { buttonRow, section, sectionHeading } from "@/components/ui/styles";
import { cn } from "@/lib/cn";
import { TestimonialsCarousel } from "./testimonials-carousel";
import { rows, str, type SectionProps } from "./utils";

/*
 * Reputon testimonial widget, rebuilt natively. The widget asks for "Manrope"
 * but never loads it, so visitors see the system sans-serif (Arial on Windows).
 * Same declaration, same result here.
 */
// The live widget lays itself out by its own width (container "tw"): cards inset 16px
// with the arrows under them; from 800px wide, inset 104px with the arrows beside them,
// 40px from the top (37px here: the live sections overlap 3px) and the pill 24px under the cards.
const widgetClass = cn(
  "px-4 pt-6 pb-6 font-[Manrope,sans-serif]",
  "@min-[800px]/tw:px-[104px] @min-[800px]/tw:pt-[37px] @min-[800px]/tw:pb-9",
);

/** "Review us" pill under the cards. */
const reviewClass = cn(
  "inline-flex h-[45px] items-center rounded-[8px] px-6 py-3",
  "text-[16px] font-medium text-[#343434] bg-[#f5f5f5]",
);

/** Client testimonials carousel (replaces the Reputon app). */
export function TestimonialsSection({ value: v }: SectionProps) {
  const heading = str(v.heading);
  const items = rows(v.items) as unknown as Testimonial[];
  return (
    <section className={section}>
      {heading ? <h2 className={sectionHeading}>{heading}</h2> : null}
      <div className="@container/tw">
        <div className={widgetClass}>
          <TestimonialsCarousel items={items} label={heading ?? "Testimonials"} />
          {str(v.buttonLabel) && str(v.buttonLink) ? (
            <div className={cn(buttonRow, "mt-[80px] @min-[800px]/tw:mt-6")}>
              <a href={str(v.buttonLink)!} target="_blank" rel="noopener noreferrer" className={reviewClass}>
                {str(v.buttonLabel)}
              </a>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
