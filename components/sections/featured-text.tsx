import { container, section, sectionHeading } from "@/components/ui/styles";
import { cn } from "@/lib/cn";
import { sectionClass, str, type SectionProps } from "./utils";

/** A centred section title with optional text below it. */
export function FeaturedTextSection({ value: v }: SectionProps) {
  const heading = str(v.heading);
  const text = str(v.text);

  // About Us: large brown title on a grey band.
  if (v.style === "band") {
    return (
      <section className={section}>
        <div className="bg-[rgb(128_128_128/0.35)] pt-[10px] pb-[3px] text-center">
          {heading ? (
            <h2 className="-mt-[10px] mb-0 p-5 text-[40px] leading-[50px] tracking-[1px] text-brand">{heading}</h2>
          ) : null}
          {text ? <p className="mb-4">{text}</p> : null}
        </div>
      </section>
    );
  }

  return (
    <section className={cn(sectionClass(v), v.spaceAbove === false && "pt-0", v.spaceBelow !== true && "pb-0")}>
      <div className={cn(container, "text-center")}>
        {str(v.overline) ? (
          <p className="mb-[6px] text-[13px] leading-[17.33px] tracking-[1.5px] uppercase md:mb-[6px] md:text-[12px] md:leading-[16px]">
            {str(v.overline)}
          </p>
        ) : null}
        {heading ? <h2 className={cn(sectionHeading, text ? "mb-[6px] md:mb-[5px]" : "mb-0 md:mb-0")}>{heading}</h2> : null}
        {text ? <p className={cn("text-center", heading && "mx-auto max-w-[650px]")}>{text}</p> : null}
      </div>
    </section>
  );
}
