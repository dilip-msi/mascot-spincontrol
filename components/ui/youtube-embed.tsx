/** Privacy-friendly YouTube player (youtube-nocookie.com), lazy-loaded. */

function youtubeId(url: string) {
  return url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/)?.[1] ?? null;
}

export function YouTubeEmbed({ url, title, feature = false }: { url: string; title: string; feature?: boolean }) {
  const id = youtubeId(url);
  if (!id) return null;
  return (
    <div className={feature ? "video-embed video-embed--feature" : "video-embed"}>
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${id}`}
        title={title}
        loading="lazy"
        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
}
