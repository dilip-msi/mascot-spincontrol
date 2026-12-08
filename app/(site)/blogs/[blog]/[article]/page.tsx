import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RichText } from "@/components/ui/rich-text";
import { ShareLinks } from "@/components/ui/share-links";
import { section, sectionHeading, textLink } from "@/components/ui/styles";
import { cn } from "@/lib/cn";
import { getArticle, getArticleParams, getBlog, getSettings } from "@/lib/content";
import { getImageSize } from "@/lib/image-size";
import { pickContinueReading } from "@/lib/related-articles";
import { articleJsonLd, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";
import { formatDate } from "@/lib/format";

// Only the handles that exist in the CMS are built; any other URL is a 404.
export const dynamicParams = false;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://mascotspincontrol.in";

/**
 * Article text column (live): 12px below every top-level block on phones, 32px
 * from 768px, none after the last; list items on taller 1.7 lines.
 */
const articleBody = cn(
  "rich-text mx-auto max-w-small",
  "[&_article>*]:m-0 [&_article>*]:pb-3 md:[&_article>*]:pb-8 [&_article>*:last-child]:pb-0",
  "[&_li]:leading-[1.7]",
);

/**
 * Post header. Phones: title, then the image edge to edge, then the date and the
 * author on separate lines. From 768px: the image (natural shape, up to 600px
 * tall), then the title, then "date · Written by …" on one line.
 */
const header = "flex flex-col";
const headerImage = cn(
  "order-2 -mx-4 mt-[10px] block h-auto w-[calc(100%+32px)] max-w-none",
  "md:order-1 md:mx-auto md:mt-0 md:mb-[25px] md:max-h-[600px] md:w-auto md:max-w-full",
);
const headerTitle = cn(
  "order-1 -mt-[5.5px] text-center text-[22px] leading-[27.5px] tracking-[0.55px]",
  "md:order-2 md:mt-0 md:mb-[9px] md:text-[28px] md:leading-[35px] md:tracking-[0.7px]",
);
const headerMeta = "order-3 mt-4 mb-3 text-center text-[13px] md:mt-0 md:mb-[28px] md:leading-[24px]";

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
  const [article, blogData, settings] = await Promise.all([getArticle(blog, slug), getBlog(blog), getSettings()]);
  if (!article) notFound();
  const path = `/blogs/${blog}/${slug}`;

  // Live theme: up to three other posts from the same blog (see pickContinueReading).
  const posts = blogData?.articles ?? [];
  const more = pickContinueReading(posts.map((a) => a.slug), slug)
    .map((s) => posts.find((a) => a.slug === s))
    .filter((a) => a !== undefined);
  const imageSize = getImageSize(article.image);

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: article.blogTitle, path: `/blogs/${blog}` },
            { name: article.title, path },
          ]),
          articleJsonLd({
            path,
            title: article.title,
            image: article.image,
            publishedAt: article.publishedAt,
            author: article.author,
            publisher: settings?.siteName || "Mascot Spincontrol India Pvt Ltd",
          }),
        ]}
      />
      <article className={section}>
        <header className={header}>
          <h1 className={headerTitle}>{article.title}</h1>
          <p className={headerMeta}>
            <time dateTime={article.publishedAt} className="block tracking-[1px] text-body-light uppercase md:inline">
              {formatDate(article.publishedAt)}
            </time>
            {article.author ? (
              <>
                <span className="mx-2 hidden text-body-light md:inline" aria-hidden="true">
                  •
                </span>
                <em className="mt-2 block md:mt-0 md:inline">Written by {article.author}</em>
              </>
            ) : null}
          </p>
          {article.image ? (
            // eslint-disable-next-line @next/next/no-img-element -- images are pre-sized at import
            <img
              src={article.image}
              alt={article.title}
              width={imageSize?.width}
              height={imageSize?.height}
              fetchPriority="high"
              className={headerImage}
            />
          ) : null}
        </header>
        <div className={articleBody}>
          <RichText content={article.body} />
        </div>
        <ShareLinks url={`${siteUrl}/blogs/${blog}/${slug}`} title={article.title} image={article.image} />
      </article>

      {more.length > 0 ? (
        <section className={cn(section, "pt-0")}>
          <div className="mx-auto -mt-3 -mb-[7px] max-w-small">
            <h2 className={sectionHeading}>Continue reading</h2>
            <div className={cn("grid grid-cols-[1fr] gap-8", more.length === 3 ? "md:grid-cols-3" : "md:grid-cols-[1fr_1fr]")}>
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
