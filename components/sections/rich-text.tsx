import { RichText } from "@/components/ui/rich-text";
import { sectionClass, str, type SectionProps } from "./utils";

/** Heading + formatted text written in the CMS editor. */
export function RichTextSection({ value: v }: SectionProps) {
  const heading = str(v.heading);
  return (
    <section className={sectionClass(v)}>
      <div className="container" style={{ textAlign: v.align === "center" ? "center" : undefined }}>
        {heading ? <h2 className="section-heading">{heading}</h2> : null}
        <RichText content={v.body} />
      </div>
    </section>
  );
}
