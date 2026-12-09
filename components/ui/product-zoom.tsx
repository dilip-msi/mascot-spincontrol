"use client";

import { useRef, useState, type MouseEvent } from "react";
import { CloseIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

/**
 * Live theme's product-zoom: a 1.7× copy of the image follows the pointer while
 * hovering (magnifier cursor), and a click opens the picture full screen over a
 * dark backdrop. X, Esc or a click outside the picture closes it.
 */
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
  const dialogRef = useRef<HTMLDialogElement>(null);

  function openFullScreen() {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    setActive(false);
    dialog.showModal();
    // The page behind stays put while the picture is open.
    document.documentElement.style.overflow = "hidden";
  }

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
    <>
    <div
      ref={rootRef}
      role="button"
      tabIndex={0}
      aria-label={alt ? `View ${alt} full screen` : "View picture full screen"}
      className={cn(
        "relative block cursor-zoom-in overflow-hidden hover:border hover:border-[#eaeaea]",
        className,
      )}
      onClick={openFullScreen}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openFullScreen();
        }
      }}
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
    <dialog
      ref={dialogRef}
      aria-label={alt || "Picture"}
      className="m-0 size-full max-h-none max-w-none bg-transparent p-0 backdrop:bg-black/80"
      onClose={() => {
        document.documentElement.style.overflow = "";
      }}
      onClick={(e) => {
        // A click on the dark area (not the picture) closes it.
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
    >
      <div className="pointer-events-none grid size-full place-items-center p-4 md:p-12">
        {/* eslint-disable-next-line @next/next/no-img-element -- full-screen view of the same image */}
        <img src={src} alt={alt} className="pointer-events-auto max-h-[calc(100dvh-2rem)] max-w-full object-contain md:max-h-[calc(100dvh-6rem)]" />
      </div>
      <button
        type="button"
        aria-label="Close"
        className="fixed right-4 top-4 grid size-11 cursor-pointer place-items-center text-white md:right-8 md:top-8"
        onClick={() => dialogRef.current?.close()}
      >
        <CloseIcon className="size-8" />
      </button>
    </dialog>
    </>
  );
}
