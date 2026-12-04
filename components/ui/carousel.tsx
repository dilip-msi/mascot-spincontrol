"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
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
    // Testimonials: 40px grey arrows (Reputon widget). Like the widget, this follows
    // the widget's own width (container "tw", see testimonials.tsx): a centred pair
    // 16px under the cards, or beside them once the widget is 800px wide.
    variant === "outside" && [
      "top-[calc(100%+16px)] size-10 bg-[#f5f5f5] text-[#484848] [box-shadow:none] [transform:none]",
      "@min-[800px]/tw:top-1/2 @min-[800px]/tw:[transform:translateY(-50%)]",
      prev
        ? "left-[calc(50%-48px)] @min-[800px]/tw:-left-16"
        : "right-auto left-[calc(50%+8px)] @min-[800px]/tw:right-[-64px] @min-[800px]/tw:left-auto",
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

/**
 * Column width: a fixed `--item-w`, or `--per-view` columns sharing the row.
 * The component passes phone and desktop values (`--*-m` / `--*-d`); these
 * classes pick the right set per breakpoint. An unset `--iw-*` leaves
 * `--item-w` invalid, so the `--per-view` fallback applies.
 */
const trackClass = cn(
  "[--gap:var(--gap-m)] [--item-w:var(--iw-m)] [--per-view:var(--pv-m)] [--track-pad:var(--pad-m)]",
  "md:[--gap:var(--gap-d)] md:[--item-w:var(--iw-d)] md:[--per-view:var(--pv-d)] md:[--track-pad:var(--pad-d)]",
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
  gapMobile,
  itemWidth,
  itemWidthMobile,
  trackClassName,
  trackPadding = 0,
  trackPaddingMobile,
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
  /** Phone gap; defaults to 16px when there is a desktop gap. */
  gapMobile?: number;
  itemWidth?: number | string;
  itemWidthMobile?: string;
  /** Extra classes for the scrolling row. */
  trackClassName?: string;
  trackPadding?: number;
  /** Phone inset; defaults to 16px when there is a desktop inset. */
  trackPaddingMobile?: number;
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

  // Desktop (-d) and phone (-m) layout values, picked per breakpoint by trackClass.
  // Phones: 16px gaps and inset (none when the desktop has none), and either a
  // fixed item width or `perViewMobile` columns.
  const style = {
    "--pv-d": perView,
    "--pv-m": itemWidthMobile ? perView : perViewMobile,
    "--gap-d": `${gap}px`,
    "--gap-m": `${gapMobile ?? (gap ? 16 : 0)}px`,
    "--pad-d": `${trackPadding}px`,
    "--pad-m": `${trackPaddingMobile ?? (trackPadding ? 16 : 0)}px`,
    ...(itemWidth ? { "--iw-d": typeof itemWidth === "number" ? `${itemWidth}px` : itemWidth } : {}),
    ...(itemWidthMobile ? { "--iw-m": itemWidthMobile } : {}),
  } as CSSProperties;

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
      <button type="button" className={carouselArrow(variant, "prev")} aria-label="Previous" onClick={() => scrollByPage(-1)}>
        <ChevronLeft className={carouselArrowIcon} />
      </button>
      <div ref={track} className={cn(trackClass, trackClassName)} style={style} onScroll={onNavigate}>
        {children}
      </div>
      <button type="button" className={carouselArrow(variant, "next")} aria-label="Next" onClick={() => scrollByPage(1)}>
        <ChevronRight className={carouselArrowIcon} />
      </button>
    </div>
  );
}
