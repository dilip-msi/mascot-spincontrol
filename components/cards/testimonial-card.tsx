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
    <figure className="h-full rounded-[20px] bg-[#f5f5f5] p-4 text-[14px] leading-[18.9px] text-[#343434]">
      <figcaption className="mb-6 flex items-center gap-3">
        {item.photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- 48px avatar
          <img src={item.photo} alt="" width={48} height={48} loading="lazy" className="size-12 rounded-full object-cover" />
        ) : null}
        <div>
          <div className="text-[12px] leading-[16.2px] font-bold text-[#1c1c1c]">{item.name}</div>
          {item.company ? <div className="text-[12px] leading-[16.2px] text-[#484848]">{item.company}</div> : null}
        </div>
      </figcaption>
      <blockquote ref={quoteRef} className="data-[clamped=true]:line-clamp-4" data-clamped={!expanded}>
        {item.quote}
      </blockquote>
      {overflows || expanded ? (
        <button
          type="button"
          className="mt-2 block cursor-pointer border-0 bg-none p-0 text-[14px] leading-[16.1px] font-medium text-[#7e808b] underline"
          aria-expanded={expanded}
          onClick={onToggle}
        >
          {expanded ? "Show less" : "Show more"}
        </button>
      ) : null}
    </figure>
  );
}
