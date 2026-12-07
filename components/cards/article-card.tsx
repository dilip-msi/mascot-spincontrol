import Link from "next/link";
import { InlineText } from "@/components/ui/inline-text";
import { formatDate } from "@/lib/format";
import { textLink } from "@/components/ui/styles";

export type ArticleCardData = {
  slug: string;
  blog: string | null;
  title: string;
  publishedAt: string;
  author?: string;
  image: string | null;
  /** Pixel size of the image, so it can reserve its space before loading. */
  imageSize?: { width: number; height: number } | null;
  excerpt: string;
};

export function ArticleCard({ article, showAuthor = false }: { article: ArticleCardData; showAuthor?: boolean }) {
  const href = `/blogs/${article.blog}/${article.slug}`;
  // Phones: a column, so the card ends right at the "Continue reading" link (no line-box space under it).
  return (
    <article className="flex flex-col items-start md:block">
      {article.image ? (
        <Link href={href} className="mb-[11px] block aspect-[4/3] w-full overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element -- images are pre-sized at import */}
          <img src={article.image} alt="" loading="lazy" className="size-full object-cover" />
        </Link>
      ) : null}
      <h3 className="mb-3 text-[18px] leading-[24px] tracking-[0.45px] md:mb-[11px] md:text-[20px] md:leading-[26.67px] md:tracking-[0.5px]">
        <Link href={href}>{article.title}</Link>
      </h3>
      <div className="mb-[11px] text-[13px] leading-[22.5px] tracking-[1px] text-body-light uppercase md:mb-3 md:leading-[24px]">
        <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
      </div>
      {showAuthor && article.author ? <div className="-mt-2 mb-3 text-[13px] italic">Written by {article.author}</div> : null}
      {/* Desktop: a fixed height keeps the cards' "Continue reading" links aligned (live: 106px). */}
      {article.excerpt ? (
        <p className="mb-[19px] text-[15px] leading-[22.5px] md:min-h-[106px] md:text-[16px] md:leading-[24px]">
          <InlineText text={article.excerpt} />
        </p>
      ) : null}
      <Link href={href} className={textLink}>
        Continue reading
      </Link>
    </article>
  );
}
