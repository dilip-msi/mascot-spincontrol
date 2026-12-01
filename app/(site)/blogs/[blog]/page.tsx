import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/cards/article-card";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { getBlog, getBlogSlugs } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

// Only the handles that exist in the CMS are built; any other URL is a 404.
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getBlogSlugs()).map((blog) => ({ blog }));
}

export async function generateMetadata({ params }: PageProps<"/blogs/[blog]">): Promise<Metadata> {
  const { blog: slug } = await params;
  const blog = await getBlog(slug);
  if (!blog) return {};
  return pageMetadata({ path: `/blogs/${slug}`, title: blog.seo.title || blog.title, description: blog.seo.description });
}

export default async function BlogPage({ params }: PageProps<"/blogs/[blog]">) {
  const { blog: slug } = await params;
  const blog = await getBlog(slug);
  if (!blog) notFound();

  return (
    <>
      <section className="hero-banner">
        {blog.bannerImage ? (
          // eslint-disable-next-line @next/next/no-img-element -- full-bleed banner
          <img src={blog.bannerImage} alt="" fetchPriority="high" />
        ) : null}
        {blog.bannerTitle ? <p className="hero-banner__title">{blog.bannerTitle}</p> : null}
      </section>

      <section className="section">
        <div className="container">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: blog.title }]} />
          <h1 className="section-heading">{blog.title}</h1>
          {blog.articles.length > 0 ? (
            <div className="article-grid">
              {blog.articles.map((a) => (
                <ArticleCard key={a.slug} article={a} showAuthor />
              ))}
            </div>
          ) : (
            <p style={{ textAlign: "center" }}>No articles found.</p>
          )}
        </div>
      </section>
    </>
  );
}
