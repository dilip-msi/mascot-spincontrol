import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import type { SectionProps } from "./utils";

/**
 * The page's breadcrumb (and optionally its title), placed among the sections.
 * Pages like About Us show a banner first, then the breadcrumb, then content.
 */
export function PageHeaderSection({ value: v, context }: SectionProps) {
  const showTitle = v.showTitle !== false;
  return (
    <section className={showTitle ? "section page-header" : "section page-header page-header--crumbs-only"}>
      <div className="container">
        <div className="page-crumbs">
          <Breadcrumbs items={context.crumbs ?? [{ label: "Home", href: "/" }]} />
        </div>
        {showTitle && context.title ? <h1 className="page-title">{context.title}</h1> : null}
      </div>
    </section>
  );
}
