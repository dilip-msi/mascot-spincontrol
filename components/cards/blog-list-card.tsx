import Link from "next/link";
import type { ArticleCardData } from "@/components/cards/article-card";
import { InlineText } from "@/components/ui/inline-text";
import { textLink } from "@/components/ui/styles";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";

/**
 * A post on a blog's listing page (/blogs/<blog>), matched to the live theme:
 * every image is cropped to 2:1 so cards stay consistent, a small 15px title, then
 * date, author, excerpt and "Continue reading". Cards fill their grid row, and
 * "Continue reading" sits at the bottom so every row lines up.
 */
export function BlogListCard({ article }: { article: ArticleCardData }) {
  const href = `/blogs/${article.blog}/${article.slug}`;
  return (
    <article className="flex h-full flex-col pb-[2px]">
      {article.image ? (
        <Link href={href} className="block">
          {/* eslint-disable-next-line @next/next/no-img-element -- images are pre-sized at import */}
          <img
            src={article.image}
            alt=""
            loading="lazy"
            width={article.imageSize?.width}
            height={article.imageSize?.height}
            className="aspect-[2] h-auto w-full object-cover"
          />
        </Link>
      ) : null}
      {/* From 768px titles reserve two lines (live), so one-line titles keep the rhythm. */}
      <h3 className="mt-3 text-[15px] leading-[20px] tracking-[0.375px] md:min-h-10">
        <Link href={href}>{article.title}</Link>
      </h3>
      <div className="mt-3 text-[13px] tracking-[1px] text-body-light uppercase">
        <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
      </div>
      {article.author ? <div className="mt-2 text-[13px] italic">Written by {article.author}</div> : null}
      {article.excerpt ? (
        <div className="mt-3">
          <InlineText text={article.excerpt} />
        </div>
      ) : null}
      {/* Pushes "Continue reading" to the bottom so it lines up across a row. */}
      <div className="flex-1" />
      <Link href={href} className={cn(textLink, "mt-[18px] self-start")}>
        Continue reading
      </Link>
    </article>
  );
}
