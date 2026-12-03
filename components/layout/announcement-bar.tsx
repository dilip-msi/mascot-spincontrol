"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function AnnouncementBar({ text, href, homeOnly }: { text: string; href: string; homeOnly: boolean }) {
  const pathname = usePathname();
  if (homeOnly && pathname !== "/") return null;
  return (
    <div className="bg-brand px-4 py-[10px] text-center text-[16px] leading-[20px] text-white">
      <div className="mx-auto">{href ? <Link href={href}>{text}</Link> : text}</div>
    </div>
  );
}
