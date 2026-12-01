"use client";

import { useEffect, useRef, useState } from "react";

export type Testimonial = { photo: string | null; name: string; company: string; quote: string };

/**
 * One testimonial (rebuilt Reputon card). The quote is clipped to 4 lines and
 * "Show more" appears only when the text actually overflows, as on the live widget.
 * Expansion is controlled by the carousel so it can collapse cards on navigation.
 */
export function TestimonialCard({
  item,
  expanded,
  onToggle,
}: {
  item: Testimonial;
  expanded: boolean;
  onToggle: () => void;
}) {
  const quoteRef = useRef<HTMLQuoteElement>(null);
  const [overflows, setOverflows] = useState(false);

  // Measure while clipped; re-measure when the card width changes.
  useEffect(() => {
    const el = quoteRef.current;
    if (!el) return;
    const measure = () => {
      if (el.dataset.clamped === "true") setOverflows(el.scrollHeight > el.clientHeight + 1);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <figure className="testimonial-card">
      <figcaption className="testimonial-card__person">
        {item.photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- 48px avatar
          <img src={item.photo} alt="" width={48} height={48} loading="lazy" />
        ) : null}
        <div>
          <div className="testimonial-card__name">{item.name}</div>
          {item.company ? <div className="testimonial-card__company">{item.company}</div> : null}
        </div>
      </figcaption>
      <blockquote ref={quoteRef} className="testimonial-card__quote" data-clamped={!expanded}>
        {item.quote}
      </blockquote>
      {overflows || expanded ? (
        <button type="button" className="testimonial-card__more" aria-expanded={expanded} onClick={onToggle}>
          {expanded ? "Show less" : "Show more"}
        </button>
      ) : null}
    </figure>
  );
}
