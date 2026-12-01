import Link from "next/link";
import { YouTubeEmbed } from "@/components/ui/youtube-embed";
import { str, type SectionProps } from "./utils";

/** Full-width YouTube video with an optional button below. */
export function VideoSection({ value: v }: SectionProps) {
  const heading = str(v.heading);
  // Live homepage: full-width 700px embed straight after testimonials, button 39px below.
  return (
    <section style={{ paddingBottom: "calc(var(--section-y) - 4px)" }}>
      {heading ? <h2 className="section-heading">{heading}</h2> : null}
      {str(v.youtubeUrl) ? <YouTubeEmbed url={str(v.youtubeUrl)!} title={heading ?? "Video"} feature /> : null}
      {str(v.buttonLabel) && str(v.buttonLink) ? (
        <div className="button-row" style={{ padding: "39px 16px 0" }}>
          <Link href={str(v.buttonLink)!} className="button button--plain">
            {str(v.buttonLabel)}
          </Link>
        </div>
      ) : null}
    </section>
  );
}
