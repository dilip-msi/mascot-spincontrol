import type { Testimonial } from "@/components/cards/testimonial-card";
import { buttonRow, section, sectionHeading } from "@/components/ui/styles";
import { cn } from "@/lib/cn";
import { TestimonialsCarousel } from "./testimonials-carousel";
import { rows, str, type SectionProps } from "./utils";

/*
 * Reputon testimonial widget, rebuilt natively. The widget asks for "Manrope"
 * but never loads it, so visitors see the system sans-serif (Arial on Windows).
 * Same declaration, same result here. On phones the cards are inset 36px so the
 * outside arrows stay on screen.
 */
const widgetClass = "mx-auto max-w-[1121px] px-9 pt-7 pb-9 font-[Manrope,sans-serif] md:px-0";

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
      <div className={widgetClass}>
        <TestimonialsCarousel items={items} label={heading ?? "Testimonials"} />
        {str(v.buttonLabel) && str(v.buttonLink) ? (
          <div className={cn(buttonRow, "mt-[17px]")}>
            <a href={str(v.buttonLink)!} target="_blank" rel="noopener noreferrer" className={reviewClass}>
              {str(v.buttonLabel)}
            </a>
          </div>
        ) : null}
      </div>
    </section>
  );
}
