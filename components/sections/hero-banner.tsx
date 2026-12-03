import type { CSSProperties } from "react";
import { visuallyHidden } from "@/components/ui/styles";
import { cn } from "@/lib/cn";
import { num, str, type SectionProps } from "./utils";

const titleClass = cn(
  "relative m-0 px-4 text-center font-heading",
  "text-[28px] leading-[33.6px] tracking-[-1px] md:text-[38px] md:leading-[42.75px]",
  "[text-shadow:1px_1px_1px_rgb(0_0_0/0.004)]",
);

/** Full-width banner image with a title over it (About Us, Our Team, blogs). */
export function HeroBannerSection({ value: v, isFirst, context }: SectionProps) {
  const heading = str(v.heading);
  const Tag = isFirst ? "h1" : "h2";
  // A set shape (width ÷ height) scales with the screen, like the live theme;
  // otherwise the banner has a fixed height (260px on phones).
  const ratio = num(v.aspectRatio, 0);
  const vars: Record<string, string | number> =
    ratio > 0
      ? { "--hero-aspect": ratio, "--hero-aspect-mobile": num(v.mobileAspectRatio, ratio) || ratio }
      : { "--hero-height": `${num(v.height, 513)}px` };
  const style = vars as CSSProperties;
  return (
    <section
      className={cn(
        "relative grid place-items-center overflow-hidden text-white",
        ratio > 0
          ? "min-h-0 aspect-(--hero-aspect-mobile) md:aspect-(--hero-aspect)"
          : "min-h-[260px] md:min-h-[var(--hero-height,513px)]",
      )}
      style={style}
    >
      {str(v.image) ? (
        // A separate phone image (live "mobile image") replaces the desktop one below 768px.
        <picture className="contents">
          {str(v.mobileImage) ? <source media="(max-width: 767px)" srcSet={str(v.mobileImage)!} /> : null}
          <img
            src={str(v.image)!}
            alt=""
            fetchPriority={isFirst ? "high" : undefined}
            className="absolute inset-0 size-full object-cover"
          />
        </picture>
      ) : null}
      {v.darken === true ? <div className="absolute inset-0 bg-black/30" aria-hidden="true" /> : null}
      {heading ? (
        <Tag className={titleClass}>{heading}</Tag>
      ) : isFirst && context.title && !context.visibleTitle ? (
        // Title is part of the banner image (Pledge With Us): keep a page heading for screen readers and SEO.
        <h1 className={visuallyHidden}>{context.title}</h1>
      ) : null}
    </section>
  );
}
