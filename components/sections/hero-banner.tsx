import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { num, str, type SectionProps } from "./utils";

const titleClass = cn(
  "relative m-0 px-4 text-center font-heading",
  "text-[28px] leading-[33.6px] tracking-[-1px] md:text-[38px] md:leading-[42.75px]",
  "[text-shadow:1px_1px_1px_rgb(0_0_0/0.004)]",
);

/** Full-width banner image with a title over it (About Us, Our Team, blogs). */
export function HeroBannerSection({ value: v, isFirst }: SectionProps) {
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
        // eslint-disable-next-line @next/next/no-img-element -- full-bleed banner
        <img
          src={str(v.image)!}
          alt=""
          fetchPriority={isFirst ? "high" : undefined}
          className="absolute inset-0 size-full object-cover"
        />
      ) : null}
      {heading ? <Tag className={titleClass}>{heading}</Tag> : null}
    </section>
  );
}
