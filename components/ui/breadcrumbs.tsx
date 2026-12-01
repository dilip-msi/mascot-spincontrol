import Link from "next/link";
import { cn } from "@/lib/cn";

export type Crumb = { label: string; href?: string };

/**
 * Two styles, as on the live site: the app breadcrumb ("Home › X", Helvetica)
 * on pages/collections/blogs, and the theme breadcrumb ("Home • X", italic) on
 * product pages.
 */
export function Breadcrumbs({ items, variant = "app" }: { items: Crumb[]; variant?: "app" | "theme" }) {
  const theme = variant === "theme";
  return (
    <nav aria-label="Breadcrumb">
      <ol
        className={cn(
          "mb-6 flex flex-wrap gap-[6px] font-[family-name:Helvetica,Arial,sans-serif] text-[12px] leading-[18px]",
          theme && "mb-[9px] font-body text-[13px] leading-[28px] italic",
        )}
      >
        {items.map((item, i) => (
          <li
            key={i}
            className={i > 0 ? cn("before:mr-[6px]", theme ? "before:content-['•']" : "before:content-['›']") : undefined}
          >
            {item.href && i < items.length - 1 ? (
              <Link href={item.href} className={theme ? "underline" : undefined}>
                {item.label}
              </Link>
            ) : (
              <span aria-current={i === items.length - 1 ? "page" : undefined}>{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
