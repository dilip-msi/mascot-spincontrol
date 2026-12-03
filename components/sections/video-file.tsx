import { container, section } from "@/components/ui/styles";
import { cn } from "@/lib/cn";
import { str, type SectionProps } from "./utils";

/** An uploaded MP4 (e.g. the Security page video). */
export function VideoFileSection({ value: v }: SectionProps) {
  if (!str(v.src)) return null;
  return (
    <section className={cn(section, "pt-0")}>
      <div className={container}>
        <video
          src={str(v.src)!}
          controls
          playsInline
          preload="metadata"
          {...(v.autoplay ? { autoPlay: true, muted: true, loop: true } : {})}
          className="block h-auto w-full"
        />
      </div>
    </section>
  );
}
