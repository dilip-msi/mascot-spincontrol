import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogListCard } from "@/components/cards/blog-list-card";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { container, flushBottom, pageCrumbs, pageCrumbsOnly, section, sectionHeading } from "@/components/ui/styles";
import { cn } from "@/lib/cn";
import { getBlog, getBlogSlugs } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

/** Full-bleed banner with its title centred on the image (live: 2:1 on phones, 2.78:1 from 768px). */
const heroBanner = "relative grid aspect-[2] place-items-center overflow-hidden text-white md:aspect-[2.7778]";

/** The banner title stays 38px on phones too (live). */
const heroTitle = cn(
  "relative px-4 text-center font-heading tracking-[-1px] [text-shadow:1px_1px_1px_rgb(0_0_0/0.004)]",
  "text-[38px] leading-[45.6px] md:leading-[42.75px]",
);

/** The blog title is its own section on live: 65px into it, the posts 65px below. */
const blogTitle = cn(sectionHeading, "-mb-[5.5px] md:-mb-[7px]");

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
        {/* Live theme darkens every blog banner (30% black) so the white title stands out. */}
        {blog.bannerImage ? <div className="absolute inset-0 bg-black/30" aria-hidden="true" /> : null}
        {blog.bannerTitle ? <p className={heroTitle}>{blog.bannerTitle}</p> : null}
      </section>

      <section className={cn(section, flushBottom)}>
        <div className={container}>
          <div className={cn(pageCrumbs, pageCrumbsOnly)}>
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: blog.title }]} />
          </div>
        </div>
      </section>

      <section className={section}>
        <div className={container}>
          <h1 className={blogTitle}>{blog.title}</h1>
        </div>
      </section>

      <section className={cn(section, "pt-0")}>
        <div className={container}>
          {blog.articles.length > 0 ? (
            // Plain rows: every card in a row is the same height, so images line up.
            <div className="grid gap-y-8 md:grid-cols-3 md:gap-x-8">
              {blog.articles.map((a) => (
                <BlogListCard key={a.slug} article={a} />
              ))}
            </div>
          ) : (
            // Empty blog (live): the message sits 68px below the title section.
            <p className="mt-[68px] -mb-1 text-center">No articles found.</p>
          )}
        </div>
      </section>
    </>
  );
}
