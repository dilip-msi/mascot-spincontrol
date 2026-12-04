import Link from "next/link";
import { YouTubeEmbed } from "@/components/ui/youtube-embed";
import { button, buttonRow, sectionHeading } from "@/components/ui/styles";
import { cn } from "@/lib/cn";
import { str, type SectionProps } from "./utils";

/** Small button under the video: a native <button> look (Arial 13.33px) at every width. */
const plainButton = cn(
  button,
  "font-[Arial,sans-serif] text-[13.33px] tracking-[normal] normal-case md:text-[13.33px]",
);

/** Full-width YouTube video with an optional button below. */
export function VideoSection({ value: v }: SectionProps) {
  const heading = str(v.heading);
  // Live homepage: full-width 700px embed straight after testimonials, button 39px below.
  return (
    <section className="px-4 pb-[calc(var(--section-y)-4px)] md:px-0">
      {heading ? <h2 className={sectionHeading}>{heading}</h2> : null}
      {str(v.youtubeUrl) ? <YouTubeEmbed url={str(v.youtubeUrl)!} title={heading ?? "Video"} feature /> : null}
      {str(v.buttonLabel) && str(v.buttonLink) ? (
        <div className={cn(buttonRow, "px-4 pt-[39px]")}>
          <Link href={str(v.buttonLink)!} className={plainButton}>
            {str(v.buttonLabel)}
          </Link>
        </div>
      ) : null}
    </section>
  );
}
