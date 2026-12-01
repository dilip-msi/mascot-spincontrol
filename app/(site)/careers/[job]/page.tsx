import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JobApplicationForm } from "@/components/forms/job-application-form";
import { BackArrowIcon, BuildingIcon, ClockIcon, PinIcon } from "@/components/ui/icons";
import { RichText } from "@/components/ui/rich-text";
import { cn } from "@/lib/cn";
import { getJob, getJobSlugs } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";

// Matched to the live CareerHire job page.
const jobPage = "px-[37.5px] pt-20 text-ink md:px-[144px] md:pt-[90px]";

const jobTitle = cn(
  "mt-[22px] mb-[13px] md:mb-[2px]",
  "font-body text-[26px] leading-[31.2px] font-semibold tracking-[0]",
);

/** Body text on these lines is 15px / 22.5px on phones, 16px / 24px from md. */
const jobText = "text-[15px] leading-[22.5px] md:text-[16px] md:leading-[24px]";

const jobInfo = cn("flex flex-wrap pt-5 pb-[10px] md:pb-5 [&_svg]:size-5 [&_svg]:flex-none", jobText);

// The description keeps 16px text on phones too (live).
const jobDescription = cn(
  "pt-[10px] text-[16px] leading-[24px] text-black md:pt-0",
  "[&_.rich-text_p]:mb-[17.5px] [&_.rich-text_p:last-child]:mb-0",
  "[&_.rich-text_ul]:mb-[41.5px] [&_.rich-text_li+li]:mt-2",
);

// The bottom padding keeps the space where the live page showed "Jobs by ShopHire".
const jobApply = "pt-[47px] pb-[123px] md:px-[41px] md:pt-[91px] md:pb-[124px]";

const jobApplyHeading = cn(
  "mb-[5px] py-5 md:mb-5",
  "text-center font-body text-[20px] leading-[24px] font-bold tracking-[0] uppercase",
);

const infoItem = "mr-[60px] inline-flex items-center gap-[10px]";

// One page per open job; closed or unknown jobs are a 404.
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getJobSlugs()).map((job) => ({ job }));
}

export async function generateMetadata({ params }: PageProps<"/careers/[job]">): Promise<Metadata> {
  const { job: slug } = await params;
  const job = await getJob(slug);
  if (!job) return {};
  return pageMetadata({ path: `/careers/${slug}`, title: job.title, description: `${job.employmentType} · ${job.location}` });
}

/** A job opening with its application form (replaces the CareerHire job page). */
export default async function JobPage({ params }: PageProps<"/careers/[job]">) {
  const { job: slug } = await params;
  const job = await getJob(slug);
  if (!job) notFound();

  return (
    <div className={jobPage}>
      <Link href="/pages/careers" className="flex items-center text-[20px] leading-[24px] [&_svg]:flex-none">
        <BackArrowIcon width={20} height={20} />
        Back to all jobs
      </Link>
      <h1 className={jobTitle}>{job.title}</h1>
      <div className={jobInfo}>
        {job.company ? (
          <span className={infoItem}>
            <BuildingIcon />
            {job.company}
          </span>
        ) : null}
        {job.location ? (
          <span className={infoItem}>
            <PinIcon />
            {job.location}
          </span>
        ) : null}
        <span className={infoItem}>
          <ClockIcon />
          {job.employmentType}
        </span>
      </div>
      {job.postedAt ? <p className={jobText}>Posted on {formatDate(job.postedAt)}</p> : null}
      <div className={jobDescription}>
        <RichText content={job.description} />
      </div>
      <section className={jobApply} aria-labelledby="apply-heading">
        <h2 id="apply-heading" className={jobApplyHeading}>Submit your application</h2>
        <JobApplicationForm job={job.title} />
      </section>
    </div>
  );
}
