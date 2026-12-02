import Link from "next/link";
import type { ArticleCardData } from "@/components/cards/article-card";
import { InlineText } from "@/components/ui/inline-text";
import { textLink } from "@/components/ui/styles";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";

/**
 * A post on a blog's listing page (/blogs/<blog>), matched to the live theme:
 * the image keeps its own shape (2:1, or square), a small 15px title, then
 * date, author, excerpt and "Continue reading". The card is as tall as its
 * content, so the masonry columns of the listing interlock; the gap between
 * cards comes from the list (none after the last card in a column).
 */
export function BlogListCard({ article }: { article: ArticleCardData }) {
  const href = `/blogs/${article.blog}/${article.slug}`;
  return (
    <article className="pb-[2px]">
      {article.image ? (
        <Link href={href} className="block">
          {/* eslint-disable-next-line @next/next/no-img-element -- images are pre-sized at import */}
          <img
            src={article.image}
            alt=""
            loading="lazy"
            width={article.imageSize?.width}
            height={article.imageSize?.height}
            className="h-auto w-full"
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
      <Link href={href} className={cn(textLink, "mt-[18px]")}>
        Continue reading
      </Link>
    </article>
  );
}
