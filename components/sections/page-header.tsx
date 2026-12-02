import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { container, flushBottom, pageCrumbs, pageCrumbsOnly, pageTitle, section, visuallyHidden } from "@/components/ui/styles";
import { cn } from "@/lib/cn";
import type { SectionProps } from "./utils";

/**
 * The page's breadcrumb (and optionally its title), placed among the sections.
 * Pages like About Us show a banner first, then the breadcrumb, then content.
 */
export function PageHeaderSection({ value: v, isFirst, context }: SectionProps) {
  const showTitle = v.showTitle !== false;
  // FAQ: no breadcrumb and no visible title; keep only the page heading for screen readers.
  if (v.showBreadcrumb === false && !showTitle) {
    return isFirst && context.title ? <h1 className={visuallyHidden}>{context.title}</h1> : null;
  }
  return (
    <section className={cn(section, (!showTitle || v.spaceBelow === false) && flushBottom)}>
      <div className={container}>
        <div className={cn(pageCrumbs, !showTitle && pageCrumbsOnly)}>
          <Breadcrumbs items={context.crumbs ?? [{ label: "Home", href: "/" }]} />
        </div>
        {showTitle && context.title ? (
          <h1 className={pageTitle}>{context.title}</h1>
        ) : isFirst && context.title ? (
          // Page opens with the breadcrumb and the title isn't shown (What We Do, Process):
          // keep a heading for screen readers and search engines.
          <h1 className={visuallyHidden}>{context.title}</h1>
        ) : null}
      </div>
    </section>
  );
}
