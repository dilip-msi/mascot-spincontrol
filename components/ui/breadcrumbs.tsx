import Link from "next/link";

export type Crumb = { label: string; href?: string };

/**
 * Two styles, as on the live site: the app breadcrumb ("Home › X", Helvetica)
 * on pages/collections/blogs, and the theme breadcrumb ("Home • X", italic) on
 * product pages.
 */
export function Breadcrumbs({ items, variant = "app" }: { items: Crumb[]; variant?: "app" | "theme" }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className={variant === "theme" ? "breadcrumb breadcrumb--theme" : "breadcrumb"}>
        {items.map((item, i) => (
          <li key={i}>
            {item.href && i < items.length - 1 ? (
              <Link href={item.href}>{item.label}</Link>
            ) : (
              <span aria-current={i === items.length - 1 ? "page" : undefined}>{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
