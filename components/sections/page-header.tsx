import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { container, flushBottom, pageCrumbs, pageTitle, section } from "@/components/ui/styles";
import { cn } from "@/lib/cn";
import type { SectionProps } from "./utils";

/** Breadcrumb only: the live bar is 26px tall (23px on phones) with nothing below it. */
const crumbsOnly = "mb-0 md:mb-0 [&_ol]:mb-[0.5px] md:[&_ol]:mb-[3px]";

/**
 * The page's breadcrumb (and optionally its title), placed among the sections.
 * Pages like About Us show a banner first, then the breadcrumb, then content.
 */
export function PageHeaderSection({ value: v, context }: SectionProps) {
  const showTitle = v.showTitle !== false;
  return (
    <section className={cn(section, !showTitle && flushBottom)}>
      <div className={container}>
        <div className={cn(pageCrumbs, !showTitle && crumbsOnly)}>
          <Breadcrumbs items={context.crumbs ?? [{ label: "Home", href: "/" }]} />
        </div>
        {showTitle && context.title ? <h1 className={pageTitle}>{context.title}</h1> : null}
      </div>
    </section>
  );
}
