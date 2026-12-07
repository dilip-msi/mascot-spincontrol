"use client";

import { useState } from "react";
import { Carousel } from "@/components/ui/carousel";
import { TestimonialCard, type Testimonial } from "@/components/cards/testimonial-card";

const cardWidth = "calc((100% - (var(--tpv) - 1) * 25px) / var(--tpv))";

/**
 * Testimonials row: arrows move one card at a time, and any expanded
 * ("Show more") card collapses as soon as the row moves, like the live widget.
 */
export function TestimonialsCarousel({ items, label }: { items: Testimonial[]; label: string }) {
  const [expanded, setExpanded] = useState<number | null>(null);

  return (
    <Carousel
      label={label}
      perView={3}
      perViewMobile={1}
      gap={25}
      gapMobile={25}
      // Cards per view (--tpv) follow the widget's width, as on the live widget:
      // 1, 2 from 652px, back to 1 when the arrows move beside the cards (800px), 2 from 828px, 3 from 1228px.
      itemWidth={cardWidth}
      itemWidthMobile={cardWidth}
      trackClassName="[--tpv:1] @min-[652px]/tw:[--tpv:2] @min-[800px]/tw:[--tpv:1] @min-[828px]/tw:[--tpv:2] @min-[1228px]/tw:[--tpv:3]"
      variant="outside"
      stepByItem
      onNavigate={() => setExpanded(null)}
    >
      {items.map((item, i) => (
        <TestimonialCard
          key={i}
          item={item}
          expanded={expanded === i}
          onToggle={() => setExpanded(expanded === i ? null : i)}
        />
      ))}
    </Carousel>
  );
}
