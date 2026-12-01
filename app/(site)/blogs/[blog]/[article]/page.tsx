import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RichText } from "@/components/ui/rich-text";
import { ShareLinks } from "@/components/ui/share-links";
import { getArticle, getArticleParams, getLatestArticles } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/format";

// Only the handles that exist in the CMS are built; any other URL is a 404.
export const dynamicParams = false;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://mascotspincontrol.in";

export async function generateStaticParams() {
  return getArticleParams();
}

export async function generateMetadata({ params }: PageProps<"/blogs/[blog]/[article]">): Promise<Metadata> {
  const { blog, article: slug } = await params;
  const article = await getArticle(blog, slug);
  if (!article) return {};
  return pageMetadata({
    path: `/blogs/${blog}/${slug}`,
    title: article.seo.title || article.title,
    description: article.seo.description || article.excerpt,
    image: article.image,
    type: "article",
    publishedTime: article.publishedAt,
  });
}

export default async function ArticlePage({ params }: PageProps<"/blogs/[blog]/[article]">) {
  const { blog, article: slug } = await params;
  const [article, latest] = await Promise.all([getArticle(blog, slug), getLatestArticles(blog, 3)]);
  if (!article) notFound();

  // Live theme: two other posts from the same blog under "Continue reading".
  const more = latest.filter((a) => a.slug !== slug).slice(0, 2);

  return (
    <>
      <article className="section article">
        {article.image ? (
          <div className="article__image">
            {/* eslint-disable-next-line @next/next/no-img-element -- images are pre-sized at import */}
            <img src={article.image} alt={article.title} fetchPriority="high" />
          </div>
        ) : null}
        <h1 className="article__title">{article.title}</h1>
        <p className="article__meta">
          <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
          {article.author ? (
            <>
              <span className="article__dot" aria-hidden="true">
                •
              </span>
              <em>Written by {article.author}</em>
            </>
          ) : null}
        </p>
        <div className="article__body rich-text">
          <RichText content={article.body} />
        </div>
        <ShareLinks url={`${siteUrl}/blogs/${blog}/${slug}`} title={article.title} image={article.image} />
      </article>

      {more.length > 0 ? (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="article-more">
            <h2 className="section-heading">Continue reading</h2>
            <div className="article-more__grid">
              {more.map((a) => {
                const href = `/blogs/${a.blog}/${a.slug}`;
                return (
                  <article key={a.slug}>
                    {a.image ? (
                      <Link href={href} className="article-card__media" style={{ display: "block" }}>
                        {/* eslint-disable-next-line @next/next/no-img-element -- images are pre-sized at import */}
                        <img src={a.image} alt={a.title} loading="lazy" />
                      </Link>
                    ) : null}
                    <h3 className="article-card__title" style={{ marginBottom: 18 }}>
                      <Link href={href}>{a.title}</Link>
                    </h3>
                    <Link href={href} className="text-link">
                      Continue reading
                    </Link>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
