import type { CSSProperties } from "react";
import { YouTubeEmbed } from "@/components/ui/youtube-embed";
import { container, section, sectionHeading } from "@/components/ui/styles";
import { cn } from "@/lib/cn";
import { num, rows, str, type SectionProps } from "./utils";

/*
 * "Our Videos" gallery (was the POWR app): 250px cards, brown title bar.
 * The live app lays cards out from the left of a 1078px-wide centred frame,
 * which runs 7px past the last row. Below 1100px: two centred columns;
 * phones (<560px): one 260px card per row.
 */
const cardsClass = cn(
  "mx-auto mt-[38px] mb-[7px] grid max-w-[1078px] gap-[10px]",
  "grid-cols-[260px] justify-center",
  "xs:mt-8 xs:grid-cols-[repeat(2,minmax(0,250px))]",
  "wide:mt-20 wide:grid-cols-[repeat(var(--columns,4),250px)] wide:justify-normal",
);

const plainClass = "grid grid-cols-[1fr] gap-8 md:grid-cols-[repeat(var(--columns,2),minmax(0,1fr))]";

/*
 * Pledge With Us (was the POWR app): 300px square players from the left of the
 * container, 10px apart, with a soft shadow; phones stack them full width.
 */
/** Live (POWR gallery): 300px squares inside 8px of padding; centred one per row on phones. */
const squaresClass =
  "grid grid-cols-[300px] justify-center gap-[10px] py-2 xs:grid-cols-[repeat(auto-fill,300px)] xs:justify-start";
const squareClass = "[box-shadow:0_2px_6px_rgb(0_0_0/0.12)] [&>div]:aspect-square";

/**
 * A card: title bar above the player. The player (YouTubeEmbed's wrapper div) is
 * a fixed 250px tall; on phones it is inset 5px.
 */
const cardClass = cn(
  "m-0 [box-shadow:0_2px_6px_rgb(0_0_0/0.12)]",
  "[&>div]:aspect-auto [&>div]:h-[250px] max-xs:[&>div]:mx-[5px] max-xs:[&>div]:w-auto",
);

const captionClass = "grid h-[46px] place-items-center bg-brand text-[18px] text-white";

/** Grid of YouTube videos, as titled cards or plain players ("Our Videos" page). */
export function VideoGridSection({ value: v }: SectionProps) {
  const heading = str(v.heading);
  if (v.style === "squares") {
    return (
      <section className="pt-[19px] pb-0">
        <div className={container}>
          {heading ? <h2 className={sectionHeading}>{heading}</h2> : null}
          <div className={squaresClass}>
            {rows(v.videos).map((video, i) =>
              str(video.youtubeUrl) ? (
                <div key={i} className={squareClass}>
                  <YouTubeEmbed url={str(video.youtubeUrl)!} title={str(video.title) ?? "Video"} />
                </div>
              ) : null,
            )}
          </div>
        </div>
      </section>
    );
  }
  const cards = v.style !== "plain";
  return (
    <section className={section}>
      <div className={container}>
        {heading ? <h2 className={sectionHeading}>{heading}</h2> : null}
        <div
          className={cards ? cardsClass : plainClass}
          style={{ "--columns": num(v.columns, cards ? 4 : 2) } as CSSProperties}
        >
          {rows(v.videos).map((video, i) => {
            if (!str(video.youtubeUrl)) return null;
            const player = <YouTubeEmbed url={str(video.youtubeUrl)!} title={str(video.title) ?? "Video"} />;
            return cards ? (
              <figure key={i} className={cardClass}>
                <figcaption className={captionClass}>{str(video.title)}</figcaption>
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
