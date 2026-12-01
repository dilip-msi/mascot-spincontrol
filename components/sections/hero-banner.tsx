import type { CSSProperties } from "react";
import { num, str, type SectionProps } from "./utils";

/** Full-width banner image with a title over it (About Us, Our Team, blogs). */
export function HeroBannerSection({ value: v, isFirst }: SectionProps) {
  const heading = str(v.heading);
  const Tag = isFirst ? "h1" : "h2";
  // A set shape (width ÷ height) scales with the screen, like the live theme;
  // otherwise the banner has a fixed height.
  const ratio = num(v.aspectRatio, 0);
  const vars: Record<string, string | number> =
    ratio > 0
      ? { "--hero-aspect": ratio, "--hero-aspect-mobile": num(v.mobileAspectRatio, ratio) || ratio }
      : { "--hero-height": `${num(v.height, 513)}px` };
  const style = vars as CSSProperties;
  return (
    <section className={ratio > 0 ? "hero-banner hero-banner--ratio" : "hero-banner"} style={style}>
      {str(v.image) ? (
        // eslint-disable-next-line @next/next/no-img-element -- full-bleed banner
        <img src={str(v.image)!} alt="" fetchPriority={isFirst ? "high" : undefined} />
      ) : null}
      {heading ? <Tag>{heading}</Tag> : null}
    </section>
  );
}
