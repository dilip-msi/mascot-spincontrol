"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function AnnouncementBar({ text, href, homeOnly }: { text: string; href: string; homeOnly: boolean }) {
  const pathname = usePathname();
  if (homeOnly && pathname !== "/") return null;
  return (
    <div className="announcement-bar">
      <div className="announcement-bar__inner">{href ? <Link href={href}>{text}</Link> : text}</div>
    </div>
  );
}
