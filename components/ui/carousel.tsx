"use client";

import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "./icons";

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
  variant?: "default" | "outside" | "theme";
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
      className={`carousel${variant === "default" ? "" : ` carousel--${variant}`}`}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => (paused.current = false)}
      onFocus={() => (paused.current = true)}
      onBlur={() => (paused.current = false)}
    >
      <style>{`@media (max-width: 767px) { [data-carousel-id="${id}"] { ${mobile} --gap: ${gap ? 16 : 0}px !important; ${trackPadding ? "--track-pad: 16px !important;" : ""} } }`}</style>
      <button type="button" className="carousel__arrow carousel__arrow--prev" aria-label="Previous" onClick={() => scrollByPage(-1)}>
        <ChevronLeft />
      </button>
      <div ref={track} className="carousel__track" data-carousel-id={id} style={style} onScroll={onNavigate}>
        {children}
      </div>
      <button type="button" className="carousel__arrow carousel__arrow--next" aria-label="Next" onClick={() => scrollByPage(1)}>
        <ChevronRight />
      </button>
    </div>
  );
}
