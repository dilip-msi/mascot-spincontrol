import { num, str, type SectionProps } from "./utils";

/** Embedded Google Map. */
export function MapSection({ value: v }: SectionProps) {
  if (!str(v.embedUrl)) return null;
  return (
    // Live: the map iframe is inline, leaving a 3px line gap under it.
    <section className="section" style={{ paddingTop: 0, paddingBottom: "calc(var(--section-y) + 3px)" }}>
      <div className="container map-embed">
        <iframe src={str(v.embedUrl)!} height={num(v.height, 450)} loading="lazy" title="Map" referrerPolicy="no-referrer-when-downgrade" />
      </div>
    </section>
  );
}
