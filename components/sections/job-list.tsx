import Link from "next/link";
import { ClockIcon, PeopleIcon, PinIcon } from "@/components/ui/icons";
import { RichText } from "@/components/ui/rich-text";
import { getOpenJobs } from "@/lib/content";
import { str, type SectionProps } from "./utils";

/**
 * Open jobs from the CMS ("Jobs (careers)"), styled like the CareerHire widget
 * the live site embedded: a 350px framed box, one row per job, then an optional
 * centred note (e.g. where to send a resume).
 */
export async function JobListSection({ value: v }: SectionProps) {
  const jobs = await getOpenJobs();
  return (
    <section className="section job-list">
      <div className="container">
        <div className="job-board">
          {jobs.length === 0 ? (
            <p className="job-board__empty">{str(v.emptyText) ?? "There are no open positions right now."}</p>
          ) : (
            <ul className="job-board__list">
              {jobs.map((job) => (
                <li key={job.slug}>
                  <Link href={`/careers/${job.slug}`} className="job-board__item">
                    <p className="job-board__title">{job.title}</p>
                    <div className="job-board__data">
                      <span className="job-board__meta">
                        {job.location ? (
                          <>
                            <PinIcon />
                            {job.location}
                          </>
                        ) : null}
                      </span>
                      <span className="job-board__meta">
                        {job.category ? (
                          <>
                            <PeopleIcon />
                            {job.category}
                          </>
                        ) : null}
                      </span>
                      <span className="job-board__meta">
                        <ClockIcon />
                        {job.employmentType}
                      </span>
                      <span className="job-board__meta">{job.salary}</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="job-board__note">
          <RichText content={v.note} />
        </div>
      </div>
    </section>
  );
}
