"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, CloseIcon, MenuIcon } from "@/components/ui/icons";

export type MenuItem = {
  label: string;
  href: string;
  children: readonly { label: string; href: string }[];
};

/** Hamburger button + left off-canvas drawer with accordion sub-menus (≤1023px). */
export function MobileMenu({ menu }: { menu: readonly MenuItem[] }) {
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
        className="site-header__burger"
        aria-label="Open menu"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <MenuIcon width={24} height={24} />
      </button>

      <div className="mobile-drawer" data-open={open} aria-hidden={!open}>
        <div className="mobile-drawer__overlay" onClick={() => setOpen(false)} />
        <nav className="mobile-drawer__panel" aria-label="Mobile">
          <div className="mobile-drawer__top">
            <Link href="/search" tabIndex={open ? 0 : -1}>
              Search
            </Link>
            <button
              type="button"
              className="mobile-drawer__close"
              aria-label="Close menu"
              tabIndex={open ? 0 : -1}
              onClick={() => setOpen(false)}
            >
              <CloseIcon width={20} height={20} />
            </button>
          </div>
          <ul>
            {menu.map((item, i) => (
              <li key={i} className="mobile-drawer__item">
                {item.children.length > 0 ? (
                  <>
                    <button
                      type="button"
                      className="mobile-drawer__row"
                      aria-expanded={expanded === i}
                      tabIndex={open ? 0 : -1}
                      onClick={() => setExpanded(expanded === i ? null : i)}
                    >
                      {item.label}
                      <ChevronDown
                        width={12}
                        height={12}
                        style={{ transform: expanded === i ? "rotate(180deg)" : undefined }}
                      />
                    </button>
                    {expanded === i ? (
                      <ul className="mobile-drawer__sub">
                        {item.children.map((child, j) => (
                          <li key={j}>
                            <Link href={child.href}>{child.label}</Link>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </>
                ) : (
                  <Link href={item.href || "/"} className="mobile-drawer__row" tabIndex={open ? 0 : -1}>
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
