"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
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
      className="slideshow"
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
      <div className="slideshow__track" style={{ transform: `translateX(-${index * 100}%)` }}>
        {visible.map((slide, i) => {
          const picture = (
            <picture>
              {slide.mobileImage ? <source media="(max-width: 767px)" srcSet={slide.mobileImage} /> : null}
              <img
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
              className="slideshow__slide"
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
          <button type="button" className="carousel__arrow carousel__arrow--prev" aria-label="Previous slide" onClick={() => go(index - 1)}>
            <ChevronLeft />
          </button>
          <button type="button" className="carousel__arrow carousel__arrow--next" aria-label="Next slide" onClick={() => go(index + 1)}>
            <ChevronRight />
          </button>
          <div className="slideshow__dots">
            {visible.map((_, i) => (
              <button
                key={i}
                type="button"
                className="slideshow__dot"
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
