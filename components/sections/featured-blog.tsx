import Link from "next/link";
import { ArticleCard } from "@/components/cards/article-card";
import { articleGrid, button, buttonRow, container, sectionHeading } from "@/components/ui/styles";
import { getLatestArticles } from "@/lib/content";
import { cn } from "@/lib/cn";
import { num, sectionClass, str, type SectionProps } from "./utils";

/** Latest posts from one blog, with a "View more" button. */
export async function FeaturedBlogSection({ value: v }: SectionProps) {
  const heading = str(v.heading);
  const blog = str(v.blog);
  const articles = await getLatestArticles(blog, num(v.limit, 3));
  return (
    <section className={sectionClass(v)}>
      <div className={container}>
        {heading ? (
          <h2 className={cn(sectionHeading, "mb-[26px]")}>
            {blog ? <Link href={`/blogs/${blog}`}>{heading}</Link> : heading}
          </h2>
        ) : null}
        <div className={cn(articleGrid, "gap-[17px] md:gap-8")}>
          {articles.map((a) => (
            <ArticleCard key={a.slug} article={a} />
          ))}
        </div>
        {blog ? (
          <div className={cn(buttonRow, "mt-[33px] md:mt-[25px]")}>
            <Link href={`/blogs/${blog}`} className={button}>
              View more
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}
