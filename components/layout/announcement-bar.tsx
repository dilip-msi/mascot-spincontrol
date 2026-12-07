"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function AnnouncementBar({ text, href, homeOnly }: { text: string; href: string; homeOnly: boolean }) {
  const pathname = usePathname();
  if (homeOnly && pathname !== "/") return null;
  return (
    // Live: 13px text, 1px letter spacing, at most 950px wide, 8px above and below.
    <div className="bg-brand px-4 text-center text-[13px] leading-[22.5px] tracking-[1px] text-white md:leading-[24px]">
      <div className="mx-auto max-w-[950px] py-2">{href ? <Link href={href}>{text}</Link> : text}</div>
    </div>
  );
}
