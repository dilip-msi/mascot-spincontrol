import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RichText } from "@/components/ui/rich-text";
import { ShareLinks } from "@/components/ui/share-links";
import { section, sectionHeading, textLink } from "@/components/ui/styles";
import { cn } from "@/lib/cn";
import { getArticle, getArticleParams, getLatestArticles } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/format";

// Only the handles that exist in the CMS are built; any other URL is a 404.
export const dynamicParams = false;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://mascotspincontrol.in";

/** Article text column: 32px below every top-level block except the last (live). */
const articleBody = cn(
  "rich-text mx-auto max-w-small",
  "[&_article>*]:m-0 [&_article>*]:pb-8 [&_article>*:last-child]:pb-0",
);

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
      <article className={section}>
        {article.image ? (
          <div className="mx-auto mb-[25px] max-w-[600px]">
            {/* eslint-disable-next-line @next/next/no-img-element -- images are pre-sized at import */}
            <img src={article.image} alt={article.title} fetchPriority="high" className="aspect-square w-full object-cover" />
          </div>
        ) : null}
        <h1 className="mb-[9px] text-center text-[28px] leading-[35px] tracking-[0.7px]">{article.title}</h1>
        <p className="mb-[28px] text-center text-[13px] leading-[24px]">
          <time dateTime={article.publishedAt} className="tracking-[1px] text-body-light uppercase">{formatDate(article.publishedAt)}</time>
          {article.author ? (
            <>
              <span className="mx-2 text-body-light" aria-hidden="true">
                •
              </span>
              <em>Written by {article.author}</em>
            </>
          ) : null}
        </p>
        <div className={articleBody}>
          <RichText content={article.body} />
        </div>
        <ShareLinks url={`${siteUrl}/blogs/${blog}/${slug}`} title={article.title} image={article.image} />
      </article>

      {more.length > 0 ? (
        <section className={cn(section, "pt-0")}>
          <div className="mx-auto -mt-3 -mb-[7px] max-w-small">
            <h2 className={sectionHeading}>Continue reading</h2>
            <div className="grid grid-cols-[1fr] gap-8 md:grid-cols-[1fr_1fr]">
              {more.map((a) => {
                const href = `/blogs/${a.blog}/${a.slug}`;
                return (
                  <article key={a.slug}>
                    {a.image ? (
                      <Link href={href} className="mb-[11px] block aspect-[4/3] overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element -- images are pre-sized at import */}
                        <img src={a.image} alt={a.title} loading="lazy" className="h-full w-full object-cover" />
                      </Link>
                    ) : null}
                    <h3 className="mb-[18px] text-[20px] leading-[26.67px] tracking-[0.5px]">
                      <Link href={href}>{a.title}</Link>
                    </h3>
                    <Link href={href} className={textLink}>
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
