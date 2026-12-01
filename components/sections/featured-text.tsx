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
    <section className={cn(sectionClass(v), "pb-0")}>
      <div className={container}>
        {heading ? <h2 className={cn(sectionHeading, text ? "mb-4 md:mb-4" : "mb-0 md:mb-0")}>{heading}</h2> : null}
        {text ? <p className="text-center">{text}</p> : null}
      </div>
    </section>
  );
}
