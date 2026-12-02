"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

const COLUMNS = 3;
const GAP_X = 32;
const GAP_Y = 32;

/**
 * Masonry columns, like the live blog listing: item 1 in column 1, item 2 in
 * column 2, item 3 in column 3, item 4 under item 1, … each column stacking its
 * items at their own heights.
 *
 * The page keeps the items in their natural order (so screen readers, keyboard
 * focus and phones get 1, 2, 3, …); from 768px a script positions them into the
 * columns, as the live theme does. Without the script they show as a plain
 * three-column grid.
 */
export function Masonry({ items }: { items: ReactNode[] }) {
  const container = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = container.current;
    if (!root) return;
    const desktop = window.matchMedia("(min-width: 768px)");

    const layout = () => {
      const children = [...root.children] as HTMLElement[];
      if (!desktop.matches) {
        root.style.height = "";
        for (const child of children) child.removeAttribute("style");
        return;
      }
      const width = (root.clientWidth - GAP_X * (COLUMNS - 1)) / COLUMNS;
      const heights = new Array<number>(COLUMNS).fill(0);
      children.forEach((child, i) => {
        const column = i % COLUMNS;
        Object.assign(child.style, { position: "absolute", width: `${width}px`, left: `${column * (width + GAP_X)}px`, top: `${heights[column]}px` });
        heights[column] += child.offsetHeight + GAP_Y;
      });
      root.style.height = `${Math.max(...heights) - GAP_Y}px`;
    };

    layout();
    const observer = new ResizeObserver(layout);
    observer.observe(root);
    for (const child of root.children) observer.observe(child);
    desktop.addEventListener("change", layout);
    return () => {
      observer.disconnect();
      desktop.removeEventListener("change", layout);
    };
  }, [items.length]);

  return (
    <div ref={container} className="relative flex flex-col gap-y-[31.6px] md:grid md:grid-cols-3 md:items-start md:gap-x-8 md:gap-y-8">
      {items.map((item, i) => (
        <div key={i}>{item}</div>
      ))}
    </div>
  );
}
