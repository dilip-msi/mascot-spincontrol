import { container, section } from "@/components/ui/styles";
import { cn } from "@/lib/cn";
import { num, str, type SectionProps } from "./utils";

/** Embedded Google Map. */
export function MapSection({ value: v }: SectionProps) {
  if (!str(v.embedUrl)) return null;
  return (
    // Live: the map iframe is inline, leaving a 3px line gap under it.
    <section className={cn(section, "pt-0 pb-[calc(var(--section-y)+3px)]")}>
      <div className={container}>
        <iframe
          src={str(v.embedUrl)!}
          height={num(v.height, 450)}
          loading="lazy"
          title="Map"
          referrerPolicy="no-referrer-when-downgrade"
          className="block w-full border-none"
        />
      </div>
    </section>
  );
}
