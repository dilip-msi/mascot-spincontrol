import { youtubeId } from "@/components/ui/youtube-embed";
import { rows, str, type SectionProps } from "./utils";

/**
 * YouTube Shorts gallery (was the SociableKIT widget on Pledge With Us):
 * a channel bar with Subscribe, then vertical players two per row in an
 * 800px frame; one per row on phones.
 */
export function YouTubeShortsSection({ value: v }: SectionProps) {
  const channelName = str(v.channelName);
  const channelUrl = str(v.channelUrl);
  const shorts = rows(v.shorts)
    .map((s) => ({ title: str(s.title) ?? "YouTube Short", id: youtubeId(str(s.youtubeUrl) ?? "") }))
    .filter((s): s is { title: string; id: string } => Boolean(s.id));
  if (shorts.length === 0) return null;

  return (
    <section className="px-(--section-x) pb-(--section-y)">
      <div className="mx-auto max-w-[800px] border border-hairline p-[18px]">
        {channelName && channelUrl ? (
          <div className="mb-[18px] flex items-center justify-between gap-4">
            <a href={channelUrl} target="_blank" rel="noopener noreferrer" className="text-[20px] font-bold text-brand underline">
              {channelName}
            </a>
            <a
              href={`${channelUrl}?sub_confirmation=1`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-[3px] bg-[#334155] px-3 py-[6px] text-[13px] text-white no-underline"
            >
              Subscribe
            </a>
          </div>
        ) : null}
        <ul className="m-0 grid list-none grid-cols-1 gap-[5px] p-0 md:grid-cols-2">
          {shorts.map((s) => (
            <li key={s.id} className="m-0">
              <div className="relative aspect-[9/16] w-full bg-black">
                <iframe
                  className="absolute inset-0 size-full"
                  src={`https://www.youtube-nocookie.com/embed/${s.id}`}
                  title={s.title}
                  loading="lazy"
                  allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
              <p className="mt-2 mb-3 text-[14px] leading-[20px]">{s.title}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
