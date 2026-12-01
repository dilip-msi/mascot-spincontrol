import { LinkedinIcon } from "@/components/ui/icons";
import { rows, str, type SectionProps } from "./utils";

/** Team members with photo, role, bio and LinkedIn link. */
export function TeamSection({ value: v }: SectionProps) {
  const heading = str(v.heading);
  return (
    <section className="section">
      <div className="container">
        {heading ? <h2 className="section-heading">{heading}</h2> : null}
        {rows(v.members).map((m, i) => (
          <div key={i} className="team-row">
            <div className="team-row__photo">
              {str(m.photo) ? (
                // eslint-disable-next-line @next/next/no-img-element -- images are pre-sized at import
                <img src={str(m.photo)!} alt={str(m.name) ?? ""} loading="lazy" />
              ) : null}
            </div>
            <div>
              <h3>{str(m.name)}</h3>
              {str(m.role) ? <p className="team-row__role">{str(m.role)}</p> : null}
              {str(m.bio) ? <p style={{ whiteSpace: "pre-line" }}>{str(m.bio)}</p> : null}
              {str(m.linkedin) ? (
                <a href={str(m.linkedin)!} target="_blank" rel="noopener noreferrer" className="text-link" style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
                  <LinkedinIcon width={12} height={12} fill="currentColor" /> LinkedIn
                </a>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
