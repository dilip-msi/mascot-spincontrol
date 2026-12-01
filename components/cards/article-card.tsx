import Link from "next/link";
import { formatDate } from "@/lib/format";

export type ArticleCardData = {
  slug: string;
  blog: string | null;
  title: string;
  publishedAt: string;
  author?: string;
  image: string | null;
  excerpt: string;
};

export function ArticleCard({ article, showAuthor = false }: { article: ArticleCardData; showAuthor?: boolean }) {
  const href = `/blogs/${article.blog}/${article.slug}`;
  return (
    <article>
      {article.image ? (
        <Link href={href} className="article-card__media" style={{ display: "block" }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- images are pre-sized at import */}
          <img src={article.image} alt="" loading="lazy" />
        </Link>
      ) : null}
      <h3 className="article-card__title">
        <Link href={href}>{article.title}</Link>
      </h3>
      <div className="article-card__meta">
        <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
      </div>
      {showAuthor && article.author ? <div className="article-card__author">Written by {article.author}</div> : null}
      {article.excerpt ? <p className="article-card__excerpt">{article.excerpt}</p> : null}
      <Link href={href} className="text-link">
        Continue reading
      </Link>
    </article>
  );
}
