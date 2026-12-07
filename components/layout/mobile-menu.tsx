"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { openSearch } from "@/lib/search";
import { ChevronDown, CloseIcon, MenuIcon } from "@/components/ui/icons";

export type MenuItem = {
  label: string;
  href: string;
  children: readonly { label: string; href: string }[];
};

/** A full-width drawer row: a link, or the button that opens a sub-menu. */
const row = "flex w-full cursor-pointer items-center justify-between p-4 text-left uppercase";

/** Hamburger button + left off-canvas drawer with accordion sub-menus (≤1023px). */
export function MobileMenu({ menu, className }: { menu: readonly MenuItem[]; className?: string }) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<number | null>(null);
  const pathname = usePathname();

  // Close the drawer after navigating.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        className={cn("block cursor-pointer p-1 nav:hidden", className)}
        aria-label="Open menu"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <MenuIcon width={24} height={24} />
      </button>

      <div
        className="group/drawer pointer-events-none fixed inset-0 z-100 data-[open=true]:pointer-events-auto"
        data-open={open}
        aria-hidden={!open}
      >
        <div
          className="absolute inset-0 bg-black opacity-0 transition-[opacity] duration-800 ease-[ease] group-data-[open=true]/drawer:opacity-50"
          onClick={() => setOpen(false)}
        />
        <nav
          className={cn(
            "absolute inset-y-0 left-0 w-[80%] max-w-[400px] overflow-y-auto bg-white font-nav text-[13px] uppercase",
            // Slides in over 0.4s, out over 0.2s.
            "[transform:translateX(-100%)] transition-[transform] duration-200 ease-standard",
            "group-data-[open=true]/drawer:[transform:translateX(0)] group-data-[open=true]/drawer:duration-400 group-data-[open=true]/drawer:ease-[ease-out]",
          )}
          aria-label="Mobile"
        >
          <div className="flex items-center justify-between border-b border-hairline p-4">
            <a
              href="/search"
              tabIndex={open ? 0 : -1}
              onClick={(e) => {
                e.preventDefault();
                setOpen(false);
                openSearch();
              }}
            >
              Search
            </a>
            <button
              type="button"
              className="cursor-pointer p-1"
              aria-label="Close menu"
              tabIndex={open ? 0 : -1}
              onClick={() => setOpen(false)}
            >
              <CloseIcon width={20} height={20} />
            </button>
          </div>
          <ul>
            {menu.map((item, i) => (
              <li key={i} className="border-b border-hairline">
                {item.children.length > 0 ? (
                  <>
                    <button
                      type="button"
                      className={row}
                      aria-expanded={expanded === i}
                      tabIndex={open ? 0 : -1}
                      onClick={() => setExpanded(expanded === i ? null : i)}
                    >
                      {item.label}
                      <ChevronDown
                        width={12}
                        height={12}
                        className={expanded === i ? "[transform:rotate(180deg)]" : undefined}
                      />
                    </button>
                    {expanded === i ? (
                      <ul className="mx-4 mb-4 border border-hairline">
                        {item.children.map((child, j) => (
                          <li key={j}>
                            <Link href={child.href} className="block px-4 py-3">
                              {child.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </>
                ) : (
                  <Link href={item.href || "/"} className={row} tabIndex={open ? 0 : -1}>
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </>
  );
}
