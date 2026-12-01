"use client";

import { useState } from "react";
import { Carousel } from "@/components/ui/carousel";
import { TestimonialCard, type Testimonial } from "@/components/cards/testimonial-card";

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
      itemWidth={357}
      itemWidthMobile="100%"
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
