import type { CSSProperties } from "react";
import { YouTubeEmbed } from "@/components/ui/youtube-embed";
import { num, rows, str, type SectionProps } from "./utils";

/** Grid of YouTube videos, as titled cards or plain players ("Our Videos" page). */
export function VideoGridSection({ value: v }: SectionProps) {
  const heading = str(v.heading);
  const cards = v.style !== "plain";
  return (
    <section className="section">
      <div className="container">
        {heading ? <h2 className="section-heading">{heading}</h2> : null}
        <div
          className={cards ? "video-cards" : "video-grid"}
          style={{ "--columns": num(v.columns, cards ? 4 : 2) } as CSSProperties}
        >
          {rows(v.videos).map((video, i) => {
            if (!str(video.youtubeUrl)) return null;
            const player = <YouTubeEmbed url={str(video.youtubeUrl)!} title={str(video.title) ?? "Video"} />;
            return cards ? (
              <figure key={i} className="video-card">
                <figcaption>{str(video.title)}</figcaption>
                {player}
              </figure>
            ) : (
              <div key={i}>{player}</div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
