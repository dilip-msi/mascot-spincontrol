import { str, type SectionProps } from "./utils";

/** An uploaded MP4 (e.g. the Security page video). */
export function VideoFileSection({ value: v }: SectionProps) {
  if (!str(v.src)) return null;
  return (
    <section className="section" style={{ paddingTop: 0 }}>
      <div className="container">
        <video
          src={str(v.src)!}
          controls
          playsInline
          preload="metadata"
          {...(v.autoplay ? { autoPlay: true, muted: true, loop: true } : {})}
          style={{ width: "100%", height: "auto", display: "block" }}
        />
      </div>
    </section>
  );
}
