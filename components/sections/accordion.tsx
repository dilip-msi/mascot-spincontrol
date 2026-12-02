import Link from "next/link";
import { ChevronDown } from "@/components/ui/icons";
import { container, section, sectionHeading } from "@/components/ui/styles";
import { cn } from "@/lib/cn";
import { rows, str, type SectionProps } from "./utils";

const summaryClass = cn(
  "flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-4 py-4",
  "text-[13px] tracking-[1px] uppercase",
  "[&::-webkit-details-marker]:hidden",
);

/** Chevron flips when the row is open. */
const chevronClass =
  "size-3 shrink-0 [transition:transform_0.2s_ease-out] group-open:[transform:rotate(180deg)]";

/** Body paragraphs keep the editor's line breaks. (The highlight shares the 12px margin, as live.) */
const paragraphClass = "mb-3 whitespace-pre-line";

/** Expandable rows (claims lists, FAQ). */
export function AccordionSection({ value: v }: SectionProps) {
  const heading = str(v.heading);
  return (
    <section className={cn(section, !heading && v.spaceAbove !== true && "pt-0", v.spaceBelow === false && "pb-0")}>
      <div className={v.width === "medium" ? "mx-auto max-w-[800px]" : container}>
        {heading ? <h2 className={sectionHeading}>{heading}</h2> : null}
        <div className="border-t border-t-hairline">
          {rows(v.items).map((item, i) => (
            <details key={i} className="group border-b border-b-hairline">
              <summary className={summaryClass}>
                {str(item.title)}
                <ChevronDown className={chevronClass} />
              </summary>
              <div className="px-4 pb-6">
                {str(item.highlight) ? <p className={cn(paragraphClass, "font-bold")}>{str(item.highlight)}</p> : null}
                {str(item.body) ? <p className={paragraphClass}>{str(item.body)}</p> : null}
                {str(item.linkLabel) && str(item.linkHref) ? (
                  <Link href={str(item.linkHref)!} className="underline">
                    {str(item.linkLabel)}
                  </Link>
                ) : null}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
