import { RichText } from "@/components/ui/rich-text";
import { container, containerNarrow, flushBottom, flushTop, sectionHeading } from "@/components/ui/styles";
import { cn } from "@/lib/cn";
import { sectionClass, str, type SectionProps } from "./utils";

/** Without space above, the live heading tucks a further 4px under the section above
    (Contact page "Get in touch"); the text below keeps its place. */
const flushTopHeading = "-mt-[9.5px] mb-[30px] md:-mt-[11px] md:mb-[29px]";

/** Heading + formatted text written in the CMS editor. */
export function RichTextSection({ value: v }: SectionProps) {
  const heading = str(v.heading);
  // Like the live theme's "spacing above/below" switches (missing = on).
  const noSpaceAbove = v.spaceAbove === false;
  return (
    <section className={cn(sectionClass(v), noSpaceAbove && flushTop, v.spaceBelow === false && flushBottom)}>
      <div
        className={cn(
          // Turnkey Advice closing note: a brown box across the whole page width inside
          // the section padding (live: 1344px at 1440), not limited to the 1200px column.
          v.highlight === true
            ? "-my-1 w-full bg-accent p-5 text-white [&_a]:text-white"
            : v.width === "narrow"
              ? containerNarrow
              : container,
          v.align === "center" && "text-center",
        )}
      >
        {heading ? <h2 className={cn(sectionHeading, noSpaceAbove && flushTopHeading)}>{heading}</h2> : null}
        <RichText content={v.body} className={v.paragraphSpacing === "wide" ? "rich-text rich-text--wide" : undefined} />
      </div>
    </section>
  );
}
