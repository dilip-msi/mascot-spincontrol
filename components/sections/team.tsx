import type { CSSProperties } from "react";
import { num, rows, str, type SectionProps } from "./utils";

/**
 * Team members (Our Team page): photo and text side by side, alternating sides,
 * matched to the live theme's "image with text" rows. Each photo is cropped to
 * the shape set in the CMS.
 */
export function TeamSection({ value: v }: SectionProps) {
  const heading = str(v.heading);
  const firstLeft = v.firstPhotoSide === "left";
  return (
    <section className="section team">
      {heading ? <h2 className="section-heading">{heading}</h2> : null}
      {rows(v.members).map((m, i) => {
        const photoLeft = (i % 2 === 0) === firstLeft;
        const aspect = num(m.photoAspect, 1) || 1;
        const style = {
          "--photo-aspect": aspect,
          "--photo-aspect-mobile": num(m.photoAspectMobile, aspect) || aspect,
        } as CSSProperties;
        return (
          <article key={i} className={photoLeft ? "team-member team-member--photo-left" : "team-member"} style={style}>
            <div className="team-member__photo">
              {str(m.photo) ? (
                // eslint-disable-next-line @next/next/no-img-element -- images are pre-sized at import
                <img src={str(m.photo)!} alt={str(m.name) ?? ""} loading={i === 0 ? undefined : "lazy"} />
              ) : null}
            </div>
            <div className="team-member__text">
              <h3>{str(m.name)}</h3>
              {str(m.role) ? <p className="team-member__role">{str(m.role)}</p> : null}
              {str(m.bio) ? <p className="team-member__bio">{str(m.bio)}</p> : null}
              {str(m.linkedin) ? (
                <a href={str(m.linkedin)!} target="_blank" rel="noopener noreferrer" className="team-member__link">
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
