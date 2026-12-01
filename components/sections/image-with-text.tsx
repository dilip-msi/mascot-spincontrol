import Link from "next/link";
import { RichText } from "@/components/ui/rich-text";
import { str, type SectionProps } from "./utils";

/** Half image / half text split (e.g. "Global CRO" on the homepage). */
export function ImageWithTextSection({ value: v }: SectionProps) {
  const heading = str(v.heading);
  return (
    <section className={`image-text image-text--image-${str(v.imagePosition) ?? "right"} ${v.background === "light" ? "section--light" : ""}`}>
      <div className="image-text__media">
        {str(v.image) ? (
          // eslint-disable-next-line @next/next/no-img-element -- full-bleed half image
          <img src={str(v.image)!} alt="" loading="lazy" />
        ) : null}
      </div>
      <div className="image-text__content">
        {heading ? <h2>{heading}</h2> : null}
        <RichText content={v.body} />
        {str(v.buttonLabel) && str(v.buttonLink) ? (
          <Link href={str(v.buttonLink)!} className="button" style={{ marginTop: 24 }}>
            {str(v.buttonLabel)}
          </Link>
        ) : null}
      </div>
    </section>
  );
}
