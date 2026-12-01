import type { CSSProperties } from "react";
import { section, sectionHeading } from "@/components/ui/styles";
import { cn } from "@/lib/cn";
import { num, rows, str, type SectionProps } from "./utils";

/** Phones: photo stacked above the text. */
const memberClass = "flex flex-col items-stretch gap-0 md:items-center md:gap-8";

/**
 * Desktop rows. Photo on the right (default): text 608px, photo 640px at 1440px.
 * Photo on the left: photo and text share the row equally (624px each).
 */
const photoRight = { member: "md:flex-row-reverse md:pl-12", photo: "md:flex-[0_0_50%]" };
const photoLeft = { member: "md:flex-row md:pr-12", photo: "md:flex-[1_1_0]" };

const photoClass = "flex-none overflow-hidden aspect-(--photo-aspect-mobile) md:aspect-(--photo-aspect)";

const nameClass = cn(
  "-mt-[5.5px] text-[22px] leading-[27.5px] tracking-[0.55px]",
  "md:-mt-[7px] md:text-[28px] md:leading-[35px] md:tracking-[0.7px]",
);

const roleClass = cn(
  "-mt-[2px] pb-[7px] font-heading text-[18px] leading-[24px] tracking-[0.5px] whitespace-pre-line",
  "md:mt-0 md:pb-[26px] md:text-[20px] md:leading-[26.67px]",
);

const linkClass = cn(
  "mt-[14px] inline-block border-b border-current md:mt-[19px]",
  "text-[13px] leading-[13px] tracking-[1px] uppercase",
);

/**
 * Team members (Our Team page): photo and text side by side, alternating sides,
 * matched to the live theme's "image with text" rows. Each photo is cropped to
 * the shape set in the CMS.
 */
export function TeamSection({ value: v }: SectionProps) {
  const heading = str(v.heading);
  const firstLeft = v.firstPhotoSide === "left";
  return (
    <section className={cn(section, "grid gap-[63px] md:gap-[72px]")}>
      {heading ? <h2 className={sectionHeading}>{heading}</h2> : null}
      {rows(v.members).map((m, i) => {
        const side = (i % 2 === 0) === firstLeft ? photoLeft : photoRight;
        const aspect = num(m.photoAspect, 1) || 1;
        const style = {
          "--photo-aspect": aspect,
          "--photo-aspect-mobile": num(m.photoAspectMobile, aspect) || aspect,
        } as CSSProperties;
        return (
          <article key={i} className={cn(memberClass, side.member)} style={style}>
            <div className={cn(photoClass, side.photo)}>
              {str(m.photo) ? (
                // eslint-disable-next-line @next/next/no-img-element -- images are pre-sized at import
                <img
                  src={str(m.photo)!}
                  alt={str(m.name) ?? ""}
                  loading={i === 0 ? undefined : "lazy"}
                  className="size-full object-cover"
                />
              ) : null}
            </div>
            <div className="min-w-0 flex-[1_1_0] pt-[47.5px] md:pt-0">
              <h3 className={nameClass}>{str(m.name)}</h3>
              {str(m.role) ? <p className={roleClass}>{str(m.role)}</p> : null}
              {str(m.bio) ? <p className="m-0">{str(m.bio)}</p> : null}
              {str(m.linkedin) ? (
                <a href={str(m.linkedin)!} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  LinkedIn
                </a>
              ) : null}
            </div>
          </article>
        );
      })}
    </section>
  );
}
