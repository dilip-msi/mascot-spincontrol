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
  return (
    <article>
      {article.image ? (
        <Link href={href} className="mb-[11px] block aspect-[4/3] overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element -- images are pre-sized at import */}
          <img src={article.image} alt="" loading="lazy" className="size-full object-cover" />
        </Link>
      ) : null}
      <h3 className="mb-[11px] text-[20px] leading-[26.67px] tracking-[0.5px]">
        <Link href={href}>{article.title}</Link>
      </h3>
      <div className="mb-3 text-[13px] leading-[24px] tracking-[1px] text-body-light uppercase">
        <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
      </div>
      {showAuthor && article.author ? <div className="-mt-2 mb-3 text-[13px] italic">Written by {article.author}</div> : null}
      {/* Fixed height keeps the cards' "Continue reading" links aligned (live: 106px, phones too). */}
      {article.excerpt ? (
        <p className="mb-[19px] min-h-[106px] text-[16px] leading-[24px]">
          <InlineText text={article.excerpt} />
        </p>
      ) : null}
      <Link href={href} className={textLink}>
        Continue reading
      </Link>
    </article>
  );
}
