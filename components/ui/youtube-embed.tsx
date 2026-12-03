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
  /** Homepage video: full width, fixed 700px tall like the live embed (16:9 on phones). */
  feature?: boolean;
}) {
  const id = youtubeId(url);
  if (!id) return null;
  return (
    <div className={cn("relative aspect-video w-full", feature && "md:aspect-auto md:h-[700px]")}>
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
