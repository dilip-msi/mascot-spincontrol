import Link from "next/link";
import { ChevronDown } from "@/components/ui/icons";
import { rows, str, type SectionProps } from "./utils";

/** Expandable rows (claims lists, FAQ). */
export function AccordionSection({ value: v }: SectionProps) {
  const heading = str(v.heading);
  return (
    <section className="section" style={{ paddingTop: heading ? undefined : 0 }}>
      <div className="container">
        {heading ? <h2 className="section-heading">{heading}</h2> : null}
        <div className="accordion">
          {rows(v.items).map((item, i) => (
            <details key={i}>
              <summary>
                {str(item.title)}
                <ChevronDown />
              </summary>
              <div className="accordion__body">
                {str(item.highlight) ? <p className="accordion__highlight">{str(item.highlight)}</p> : null}
                {str(item.body) ? <p>{str(item.body)}</p> : null}
                {str(item.linkLabel) && str(item.linkHref) ? (
                  <Link href={str(item.linkHref)!}>{str(item.linkLabel)}</Link>
                ) : null}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
