"use client";

import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { ChevronLeft, ChevronRight } from "./icons";

export type CarouselVariant = "default" | "outside" | "theme";

/**
 * Classes for a round prev/next arrow, vertically centred on its (relative) parent.
 * Also used by the slideshow, which has the "theme" arrows.
 */
export function carouselArrow(variant: CarouselVariant, side: "prev" | "next") {
  const prev = side === "prev";
  return cn(
    "group/arrow absolute top-1/2 z-2 grid size-8 cursor-pointer place-items-center rounded-[50%] bg-white text-black",
    "[box-shadow:0_1px_4px_rgb(0_0_0/0.2)] [transform:translateY(-50%)]",
    prev ? "left-2" : "right-2",
    // Testimonials: 40px grey arrows outside the cards (Reputon widget).
    variant === "outside" && [
      "size-8 bg-[#f5f5f5] text-[#484848] [box-shadow:none] md:size-10",
      prev ? "-left-9 md:-left-16" : "-right-9 md:-right-16",
    ],
    // Theme carousels (slideshow, Best Sellers): 34px white circles.
    variant === "theme" && [
      "size-[34px] border-[0.8px] border-[#eaeaea] bg-white opacity-85 [box-shadow:none]",
      prev ? "left-8" : "right-8",
    ],
  );
}

/** Arrow chevrons shrink slightly on hover, like the live theme's icons. */
export const carouselArrowIcon =
  "size-3 transition-[transform] duration-200 ease-out-expo group-hover/arrow:[transform:scale(0.9)]";

/** Column width: a fixed `--item-w`, or `--per-view` columns sharing the row. */
const trackClass = cn(
  "grid auto-cols-[var(--item-w,calc((100%_-_(var(--per-view)_-_1)_*_var(--gap))_/_var(--per-view)))] grid-flow-col gap-(--gap)",
  "snap-x snap-mandatory scroll-px-(--track-pad,0) overflow-x-auto scroll-smooth px-(--track-pad,0) [&>*]:snap-start",
  "cursor-grab active:cursor-grabbing [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
);

/**
 * Horizontal carousel built on CSS scroll-snap (swipe/drag works natively).
 *
 * Sizing: either `perView` items fill the width (≤767px: `perViewMobile`), or
 * every item has a fixed `itemWidth` and the row bleeds off the right edge
 * (the live "Best Sellers" row). `trackPadding` insets the first item.
 */
export function Carousel({
  children,
  perView,
  perViewMobile,
  gap = 32,
  itemWidth,
  itemWidthMobile,
  trackPadding = 0,
  autoplaySeconds = 0,
  label,
  variant = "default",
  stepByItem = false,
  onNavigate,
}: {
  children: ReactNode;
  perView: number;
  perViewMobile: number;
  gap?: number;
  itemWidth?: number;
  itemWidthMobile?: string;
  trackPadding?: number;
  autoplaySeconds?: number;
  label: string;
  variant?: CarouselVariant;
  /** Arrows move one item at a time instead of a full page. */
  stepByItem?: boolean;
  /** Called whenever the row moves (arrows, autoplay or swipe). */
  onNavigate?: () => void;
}) {
  const track = useRef<HTMLDivElement>(null);
  const paused = useRef(false);
  const id = useId();

  const scrollByPage = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
    let step = el.clientWidth - trackPadding;
    if (stepByItem) {
      const first = el.firstElementChild as HTMLElement | null;
      step = first ? first.getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap || "0") : step;
    }
    if (dir === 1 && atEnd) el.scrollTo({ left: 0 });
    else el.scrollBy({ left: dir * step });
  };

  useEffect(() => {
    if (!autoplaySeconds) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      if (!paused.current) scrollByPage(1);
    }, autoplaySeconds * 1000);
    return () => window.clearInterval(timer);
    // scrollByPage only reads refs; re-arming on every render is unnecessary.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoplaySeconds]);

  const style = {
    "--per-view": perView,
    "--gap": `${gap}px`,
    "--track-pad": `${trackPadding}px`,
    ...(itemWidth ? { "--item-w": `${itemWidth}px` } : {}),
  } as CSSProperties;

  const mobile = itemWidthMobile
    ? `--item-w: ${itemWidthMobile} !important;`
    : `--per-view: ${perViewMobile} !important; --item-w: initial !important;`;

  return (
    <div
      className="relative"
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => (paused.current = false)}
      onFocus={() => (paused.current = true)}
      onBlur={() => (paused.current = false)}
    >
      <style>{`@media (max-width: 767px) { [data-carousel-id="${id}"] { ${mobile} --gap: ${gap ? 16 : 0}px !important; ${trackPadding ? "--track-pad: 16px !important;" : ""} } }`}</style>
      <button type="button" className={carouselArrow(variant, "prev")} aria-label="Previous" onClick={() => scrollByPage(-1)}>
        <ChevronLeft className={carouselArrowIcon} />
      </button>
      <div ref={track} className={trackClass} data-carousel-id={id} style={style} onScroll={onNavigate}>
        {children}
      </div>
      <button type="button" className={carouselArrow(variant, "next")} aria-label="Next" onClick={() => scrollByPage(1)}>
        <ChevronRight className={carouselArrowIcon} />
      </button>
    </div>
  );
}
