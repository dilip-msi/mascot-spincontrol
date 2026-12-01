import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/cards/article-card";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { articleGrid, container, section, sectionHeading } from "@/components/ui/styles";
import { cn } from "@/lib/cn";
import { getBlog, getBlogSlugs } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

/** Full-bleed banner with its title centred on the image. */
const heroBanner = "relative grid min-h-[260px] place-items-center overflow-hidden text-white md:min-h-[513px]";

const heroTitle = cn(
  "relative px-4 text-center font-heading tracking-[-1px] [text-shadow:1px_1px_1px_rgb(0_0_0/0.004)]",
  "text-[28px] leading-[33.6px] md:text-[38px] md:leading-[42.75px]",
);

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
      <section className={heroBanner}>
        {blog.bannerImage ? (
          // eslint-disable-next-line @next/next/no-img-element -- full-bleed banner
          <img src={blog.bannerImage} alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
        ) : null}
        {blog.bannerTitle ? <p className={heroTitle}>{blog.bannerTitle}</p> : null}
      </section>

      <section className={section}>
        <div className={container}>
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: blog.title }]} />
          <h1 className={sectionHeading}>{blog.title}</h1>
          {blog.articles.length > 0 ? (
            <div className={articleGrid}>
              {blog.articles.map((a) => (
                <ArticleCard key={a.slug} article={a} showAuthor />
              ))}
            </div>
          ) : (
            <p className="text-center">No articles found.</p>
          )}
        </div>
      </section>
    </>
  );
}
