import { cn } from "@/lib/cn";

/** Privacy-friendly YouTube player (youtube-nocookie.com), lazy-loaded. */

export function youtubeId(url: string) {
  return url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/)?.[1] ?? null;
}

export function YouTubeEmbed({
  url,
  title,
  feature = false,
}: {
  url: string;
  title: string;
  /** Homepage video: full width, 700px tall like the live embed (phones: 300px, inset 16px). */
  feature?: boolean;
}) {
  const id = youtubeId(url);
  if (!id) return null;
  return (
    <div className={cn("relative aspect-video w-full", feature && "aspect-auto h-[300px] md:h-[700px]")}>
      <iframe
        className="absolute inset-0 size-full"
        src={`https://www.youtube-nocookie.com/embed/${id}`}
        title={title}
        loading="lazy"
        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
}
