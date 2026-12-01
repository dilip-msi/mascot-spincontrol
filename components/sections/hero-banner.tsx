import type { CSSProperties } from "react";
import { num, str, type SectionProps } from "./utils";

/** Full-width banner image with a title over it (e.g. the blog banner). */
export function HeroBannerSection({ value: v, isFirst }: SectionProps) {
  const heading = str(v.heading);
  const Tag = isFirst ? "h1" : "h2";
  return (
    <section className="hero-banner" style={{ "--hero-height": `${num(v.height, 513)}px` } as CSSProperties}>
      {str(v.image) ? (
        // eslint-disable-next-line @next/next/no-img-element -- full-bleed banner
        <img src={str(v.image)!} alt="" fetchPriority={isFirst ? "high" : undefined} />
      ) : null}
      {heading ? <Tag>{heading}</Tag> : null}
    </section>
  );
}
