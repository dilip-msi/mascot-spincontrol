import Link from "next/link";
import { ArticleCard } from "@/components/cards/article-card";
import { getLatestArticles } from "@/lib/content";
import { num, sectionClass, str, type SectionProps } from "./utils";

/** Latest posts from one blog, with a "View more" button. */
export async function FeaturedBlogSection({ value: v }: SectionProps) {
  const heading = str(v.heading);
  const blog = str(v.blog);
  const articles = await getLatestArticles(blog, num(v.limit, 3));
  return (
    <section className={sectionClass(v)}>
      <div className="container">
        {heading ? (
          <h2 className="section-heading">{blog ? <Link href={`/blogs/${blog}`}>{heading}</Link> : heading}</h2>
        ) : null}
        <div className="article-grid">
          {articles.map((a) => (
            <ArticleCard key={a.slug} article={a} />
          ))}
        </div>
        {blog ? (
          <div className="button-row" style={{ marginTop: 33 }}>
            <Link href={`/blogs/${blog}`} className="button">
              View more
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}
