import Link from "next/link";
import type { CSSProperties } from "react";
import { getAnnouncement, getHeader } from "@/lib/content";
import { cn } from "@/lib/cn";
import { AnnouncementBar } from "./announcement-bar";
import { ChevronDown, SearchIcon } from "@/components/ui/icons";
import { MobileMenu } from "./mobile-menu";

/** Top-level menu entries (links and dropdown triggers). */
const menuEntry = "inline-flex cursor-pointer items-center gap-[6px] px-[10px] py-[15px]";

/** Dropdown: fades in on hover / keyboard focus of its menu entry. */
const submenu = cn(
  "invisible absolute top-full left-0 z-50 min-w-[269px] border border-dropdown-border bg-white font-normal text-menu-sub opacity-0",
  "transition-[opacity,visibility] delay-150 duration-300 ease-[ease-out]",
  "group-hover/entry:visible group-hover/entry:opacity-100 group-focus-within/entry:visible group-focus-within/entry:opacity-100",
);

export async function SiteHeader() {
  const [header, announcement] = await Promise.all([getHeader(), getAnnouncement()]);
  const menu = header?.menu ?? [];

  return (
    <>
      {announcement?.enabled && announcement.text ? (
        <AnnouncementBar text={announcement.text} href={announcement.href} homeOnly={announcement.homeOnly} />
      ) : null}

      <header className="bg-light px-(--section-x) pt-[10px]">
        {/* Below 1024px: burger | centred logo | search, in 40px side columns. */}
        <div className="grid min-h-[100px] grid-cols-[40px_1fr_40px] items-center gap-6 lg:min-h-[86px] lg:grid-cols-[auto_1fr_auto]">
          <MobileMenu menu={menu} />

          <Link
            href="/"
            className="-mt-1 justify-self-center p-2 lg:justify-self-auto"
            style={{ "--logo-width": `${header?.logoWidth ?? 163}px` } as CSSProperties}
          >
            {header?.logo ? (
              // eslint-disable-next-line @next/next/no-img-element -- fixed-size brand asset
              <img
                src={header.logo}
                alt={header.logoAlt}
                width={header.logoWidth ?? 163}
                height={70}
                className="w-[128px] lg:w-(--logo-width)"
              />
            ) : (
              "Mascot Spincontrol"
            )}
          </Link>

          <nav className="hidden lg:block" aria-label="Main">
            <ul className="flex flex-wrap justify-center font-nav text-[13px] leading-[20px] font-medium uppercase">
              {menu.map((item, i) => {
                const hasChildren = item.children.length > 0;
                const label = (
                  <>
                    {item.label}
                    {hasChildren ? <ChevronDown className="size-[10px]" /> : null}
                  </>
                );
                return (
                  <li key={i} className="group/entry relative">
                    {item.href ? (
                      <Link href={item.href} className={menuEntry}>
                        {label}
                      </Link>
                    ) : (
                      <span tabIndex={0} aria-haspopup={hasChildren || undefined} className={menuEntry}>
                        {label}
                      </span>
                    )}
                    {hasChildren ? (
                      <ul className={submenu}>
                        {item.children.map((child, j) => (
                          <li key={j}>
                            <Link href={child.href} className="block px-[10px] py-[15px]">
                              {child.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Same width as the live search + account icon group, so the menu centres identically
              (desktop only: it would overflow the 40px mobile column). */}
          <div className="flex min-w-0 items-center justify-end gap-4 lg:min-w-[84px]">
            <Link href="/search" aria-label="Search">
              <SearchIcon className="size-[22px]" />
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}
