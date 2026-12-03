import type { ComponentType } from "react";
import { AccordionSection } from "./accordion";
import { ButtonSection } from "./button";
import { CampaignSection } from "./campaign";
import { CollectionListSection } from "./collection-list";
import { FeaturedBlogSection } from "./featured-blog";
import { FeaturedCollectionSection } from "./featured-collection";
import { FeaturedTextSection } from "./featured-text";
import { FormSection } from "./form";
import { HeroBannerSection } from "./hero-banner";
import { ImageWithTextSection } from "./image-with-text";
import { JobListSection } from "./job-list";
import { LogoGridSection } from "./logo-grid";
import { MapSection } from "./map";
import { PageHeaderSection } from "./page-header";
import { RichTextSection } from "./rich-text";
import { SlideshowSection } from "./slideshow";
import { TeamSection } from "./team";
import { TestimonialsSection } from "./testimonials";
import { VideoSection } from "./video";
import { VideoFileSection } from "./video-file";
import { VideoGridSection } from "./video-grid";
import { YouTubeShortsSection } from "./youtube-shorts";
import { ImageGridSection } from "./image-grid";
import type { Row, SectionContext, SectionProps } from "./utils";

/**
 * Renders the "Sections" blocks edited in the CMS (homepage + pages).
 *
 * Each key matches a block type in cms/blocks.ts. To add a new section type:
 * define its fields there, create a component in this folder, register it here.
 * Markdoc fields arrive already transformed into render trees by lib/content.ts.
 */
const registry: Record<string, ComponentType<SectionProps>> = {
  heroBanner: HeroBannerSection,
  pageHeader: PageHeaderSection,
  slideshow: SlideshowSection,
  featuredText: FeaturedTextSection,
  richText: RichTextSection,
  imageWithText: ImageWithTextSection,
  button: ButtonSection,
  featuredCollection: FeaturedCollectionSection,
  collectionList: CollectionListSection,
  featuredBlog: FeaturedBlogSection,
  testimonials: TestimonialsSection,
  video: VideoSection,
  videoGrid: VideoGridSection,
  videoFile: VideoFileSection,
  logoGrid: LogoGridSection,
  team: TeamSection,
  accordion: AccordionSection,
  map: MapSection,
  jobList: JobListSection,
  campaign: CampaignSection,
  youtubeShorts: YouTubeShortsSection,
  imageGrid: ImageGridSection,
  form: FormSection,
};

type Block = { discriminant: string; value: Row };

export function Sections({ blocks, context = {} }: { blocks: unknown; context?: SectionContext }) {
  if (!Array.isArray(blocks)) return null;
  const visibleTitle = (blocks as Block[]).some((b) => b.discriminant === "pageHeader" && b.value?.showTitle !== false);
  const ctx = { ...context, visibleTitle };
  return (
    <>
      {(blocks as Block[]).map((block, i) => {
        const Section = registry[block.discriminant];
        return Section ? <Section key={i} value={block.value} isFirst={i === 0} context={ctx} /> : null;
      })}
    </>
  );
}

/** True when the page places its own breadcrumb/title block among its sections. */
export function hasPageHeader(blocks: unknown) {
  return Array.isArray(blocks) && (blocks as Block[]).some((b) => b.discriminant === "pageHeader");
}
