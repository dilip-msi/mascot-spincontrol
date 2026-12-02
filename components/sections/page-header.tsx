import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { container, flushBottom, pageCrumbs, pageCrumbsOnly, pageTitle, section } from "@/components/ui/styles";
import { cn } from "@/lib/cn";
import type { SectionProps } from "./utils";

/**
 * The page's breadcrumb (and optionally its title), placed among the sections.
 * Pages like About Us show a banner first, then the breadcrumb, then content.
 */
export function PageHeaderSection({ value: v, context }: SectionProps) {
  const showTitle = v.showTitle !== false;
  return (
    <section className={cn(section, !showTitle && flushBottom)}>
      <div className={container}>
        <div className={cn(pageCrumbs, !showTitle && pageCrumbsOnly)}>
          <Breadcrumbs items={context.crumbs ?? [{ label: "Home", href: "/" }]} />
        </div>
        {showTitle && context.title ? <h1 className={pageTitle}>{context.title}</h1> : null}
      </div>
    </section>
  );
}
