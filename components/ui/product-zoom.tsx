"use client";

import { useRef, useState, type MouseEvent } from "react";
import { cn } from "@/lib/cn";

/** Live theme's product-zoom: a 1.7× copy of the image follows the pointer while hovering. */
const MAGNIFY = 1.7;

export function ProductZoom({
  src,
  alt,
  priority,
  className,
}: {
  src: string;
  alt: string;
  priority?: boolean;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const bigRef = useRef<HTMLImageElement>(null);
  const frame = useRef(0);
  const [active, setActive] = useState(false);

  function move(e: MouseEvent<HTMLDivElement>) {
    const root = rootRef.current;
    const big = bigRef.current;
    if (!root || !big) return;
    const { clientX, clientY } = e;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const r = root.getBoundingClientRect();
      // Same maths as the theme: offset by (pointer distance) × (enlarged − original) / original.
      const ratio = MAGNIFY - 1;
      big.style.left = `${-(clientX - r.left) * ratio}px`;
      big.style.top = `${-(clientY - r.top) * ratio}px`;
    });
  }

  return (
    <div
      ref={rootRef}
      className={cn(
        "relative block overflow-hidden hover:border hover:border-[#eaeaea]",
        className,
      )}
      onMouseEnter={(e) => {
        setActive(true);
        move(e);
      }}
      onMouseLeave={() => setActive(false)}
      onMouseMove={move}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- images are pre-sized at import */}
      <img
        src={src}
        alt={alt}
        fetchPriority={priority ? "high" : undefined}
        className="aspect-square w-full object-cover"
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- the enlarged copy */}
      <img
        ref={bigRef}
        src={src}
        alt=""
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute aspect-square max-w-none object-cover",
          !active && "hidden",
        )}
        style={{ width: `${MAGNIFY * 100}%` }}
      />
    </div>
  );
}
