import { RichText } from "@/components/ui/rich-text";
import { sectionClass, str, type SectionProps } from "./utils";

/** Heading + formatted text written in the CMS editor. */
export function RichTextSection({ value: v }: SectionProps) {
  const heading = str(v.heading);
  // Like the live theme's "spacing above/below" switches (missing = on).
  const classes = [
    sectionClass(v),
    v.spaceAbove === false ? "section--flush-top" : "",
    v.spaceBelow === false ? "section--flush-bottom" : "",
  ].filter(Boolean);
  return (
    <section className={[...classes, "rich-text-section"].join(" ")}>
      <div
        className={v.width === "narrow" ? "container container--narrow" : "container"}
        style={{ textAlign: v.align === "center" ? "center" : undefined }}
      >
        {heading ? <h2 className="section-heading">{heading}</h2> : null}
        <RichText content={v.body} className={v.paragraphSpacing === "wide" ? "rich-text rich-text--wide" : undefined} />
      </div>
    </section>
  );
}
