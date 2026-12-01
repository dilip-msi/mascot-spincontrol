import Link from "next/link";
import type { CSSProperties } from "react";
import { getAnnouncement, getHeader } from "@/lib/content";
import { AnnouncementBar } from "./announcement-bar";
import { ChevronDown, SearchIcon } from "@/components/ui/icons";
import { MobileMenu } from "./mobile-menu";

export async function SiteHeader() {
  const [header, announcement] = await Promise.all([getHeader(), getAnnouncement()]);
  const menu = header?.menu ?? [];

  return (
    <>
      {announcement?.enabled && announcement.text ? (
        <AnnouncementBar text={announcement.text} href={announcement.href} homeOnly={announcement.homeOnly} />
      ) : null}

      <header className="site-header">
        <div className="site-header__inner">
          <MobileMenu menu={menu} />

          <Link
            href="/"
            className="site-header__logo"
            style={{ "--logo-width": `${header?.logoWidth ?? 163}px` } as CSSProperties}
          >
            {header?.logo ? (
              // eslint-disable-next-line @next/next/no-img-element -- fixed-size brand asset
              <img src={header.logo} alt={header.logoAlt} width={header.logoWidth ?? 163} height={70} />
            ) : (
              "Mascot Spincontrol"
            )}
          </Link>

          <nav className="site-header__nav" aria-label="Main">
            <ul className="site-menu">
              {menu.map((item, i) => {
                const hasChildren = item.children.length > 0;
                const label = (
                  <>
                    {item.label}
                    {hasChildren ? <ChevronDown className="site-menu__chevron" /> : null}
                  </>
                );
                return (
                  <li key={i}>
                    {item.href ? (
                      <Link href={item.href}>{label}</Link>
                    ) : (
                      <span tabIndex={0} aria-haspopup={hasChildren || undefined}>
                        {label}
                      </span>
                    )}
                    {hasChildren ? (
                      <ul className="site-submenu">
                        {item.children.map((child, j) => (
                          <li key={j}>
                            <Link href={child.href}>{child.label}</Link>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="site-header__icons">
            <Link href="/search" aria-label="Search">
              <SearchIcon />
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}
