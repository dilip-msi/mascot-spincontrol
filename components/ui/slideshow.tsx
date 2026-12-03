"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { carouselArrow, carouselArrowIcon } from "./carousel";
import { ChevronLeft, ChevronRight } from "./icons";

export type Slide = {
  image: string | null;
  mobileImage: string | null;
  alt: string;
  link: string;
};

/** Full-width hero slideshow: autoplay, arrows, dots and swipe. */
export function Slideshow({ slides, autoplaySeconds }: { slides: Slide[]; autoplaySeconds: number }) {
  const visible = slides.filter((s) => s.image);
  const [index, setIndex] = useState(0);
  const paused = useRef(false);
  const touchX = useRef<number | null>(null);
  const count = visible.length;

  const go = (i: number) => setIndex(((i % count) + count) % count);

  useEffect(() => {
    if (!autoplaySeconds || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      if (!paused.current) setIndex((i) => (i + 1) % count);
    }, autoplaySeconds * 1000);
    return () => window.clearInterval(id);
  }, [autoplaySeconds, count]);

  if (count === 0) return null;

  return (
    <section
      className="relative overflow-hidden"
      aria-roledescription="carousel"
      aria-label="Highlights"
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => (paused.current = false)}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
        touchX.current = null;
      }}
    >
      <div className="flex transition-[transform] duration-1000 ease-[ease-out]" style={{ transform: `translateX(-${index * 100}%)` }}>
        {visible.map((slide, i) => {
          const picture = (
            <picture>
              {slide.mobileImage ? <source media="(max-width: 767px)" srcSet={slide.mobileImage} /> : null}
              <img
                className="aspect-[1] w-full object-cover md:aspect-[1425/513]"
                src={slide.image!}
                alt={slide.alt}
                loading={i === 0 ? "eager" : "lazy"}
                fetchPriority={i === 0 ? "high" : undefined}
              />
            </picture>
          );
          return (
            <div
              key={i}
              className="flex-[0_0_100%]"
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
              aria-hidden={i !== index}
            >
              {slide.link ? (
                <Link href={slide.link} tabIndex={i === index ? 0 : -1}>
                  {picture}
                </Link>
              ) : (
                picture
              )}
            </div>
          );
        })}
      </div>

      {count > 1 ? (
        <>
          <button type="button" className={carouselArrow("theme", "prev")} aria-label="Previous slide" onClick={() => go(index - 1)}>
            <ChevronLeft className={carouselArrowIcon} />
          </button>
          <button type="button" className={carouselArrow("theme", "next")} aria-label="Next slide" onClick={() => go(index + 1)}>
            <ChevronRight className={carouselArrowIcon} />
          </button>
          {/* Phones: a centred row under the image; desktop: bottom-right over it. */}
          <div className="static right-8 bottom-8 flex justify-center gap-2 py-3 md:absolute md:justify-normal md:py-0">
            {visible.map((_, i) => (
              <button
                key={i}
                type="button"
                className={cn(
                  "size-3 cursor-pointer rounded-[50%] bg-black opacity-30 transition-[opacity] duration-200 ease-[ease]",
                  "aria-[current=true]:opacity-100 md:bg-white md:opacity-60",
                )}
                aria-label={`Go to slide ${i + 1}`}
                aria-current={i === index}
                onClick={() => go(i)}
              />
            ))}
          </div>
        </>
      ) : null}
    </section>
  );
}
