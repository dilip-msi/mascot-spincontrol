import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JobApplicationForm } from "@/components/forms/job-application-form";
import { BackArrowIcon, BuildingIcon, ClockIcon, PinIcon } from "@/components/ui/icons";
import { RichText } from "@/components/ui/rich-text";
import { getJob, getJobSlugs } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";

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
    <div className="job-page">
      <Link href="/pages/careers" className="job-page__back">
        <BackArrowIcon width={20} height={20} />
        Back to all jobs
      </Link>
      <h1 className="job-page__title">{job.title}</h1>
      <div className="job-page__info">
        {job.company ? (
          <span>
            <BuildingIcon />
            {job.company}
          </span>
        ) : null}
        {job.location ? (
          <span>
            <PinIcon />
            {job.location}
          </span>
        ) : null}
        <span>
          <ClockIcon />
          {job.employmentType}
        </span>
      </div>
      {job.postedAt ? <p className="job-page__posted">Posted on {formatDate(job.postedAt)}</p> : null}
      <div className="job-page__description">
        <RichText content={job.description} />
      </div>
      <section className="job-page__apply" aria-labelledby="apply-heading">
        <h2 id="apply-heading">Submit your application</h2>
        <JobApplicationForm job={job.title} />
      </section>
    </div>
  );
}
