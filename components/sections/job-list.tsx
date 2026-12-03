import Link from "next/link";
import { ClockIcon, PeopleIcon, PinIcon } from "@/components/ui/icons";
import { RichText } from "@/components/ui/rich-text";
import { container, section } from "@/components/ui/styles";
import { getOpenJobs } from "@/lib/content";
import { cn } from "@/lib/cn";
import { str, type SectionProps } from "./utils";

/** The framed widget box: browser-default 2px inset border, Times New Roman inside. */
const boardClass = cn(
  "h-[350px] overflow-auto border-2 border-black bg-white [border-style:inset]",
  "font-['Times_New_Roman',Times,serif] text-[16px] leading-[19.2px] text-ink",
);

/** Location / category / type / salary columns, as wide as the live ones. */
const dataClass = "grid grid-cols-[1fr] gap-y-[10.5px] py-5 md:grid-cols-[306fr_307fr_211fr_306fr] md:gap-y-[normal]";

/** One column; the 14px gap is the live 10px icon margin + a word space. */
const metaClass = "flex min-h-5 items-center gap-[14px] pl-5";

const iconClass = "size-5 flex-none text-[#212b36]";

/**
 * Open jobs from the CMS ("Jobs (careers)"), styled like the CareerHire widget
 * the live site embedded: a 350px framed box, one row per job, then an optional
 * centred note (e.g. where to send a resume).
 */
export async function JobListSection({ value: v }: SectionProps) {
  const jobs = await getOpenJobs();
  return (
    // Directly under the page title; the page ends 67px below the note (live).
    <section className={cn(section, "pt-0 pb-[28.5px] md:pb-[67px]")}>
      <div className={container}>
        <div className={boardClass}>
          {jobs.length === 0 ? (
            <p className="m-2 py-[60px] text-center">{str(v.emptyText) ?? "There are no open positions right now."}</p>
          ) : (
            <ul className="mx-[6px] my-2 list-none p-0 [box-shadow:0_0_2px_0_#c2c2c2] md:mx-2">
              {jobs.map((job, i) => (
                <li key={job.slug} className={i > 0 ? "border-t border-t-[rgb(194_194_194/0.35)]" : undefined}>
                  <Link href={`/careers/${job.slug}`} className="block px-[25px] pt-5 pb-[10px] hover:bg-[#fafafa]">
                    <p className="m-0 font-bold">{job.title}</p>
                    <div className={dataClass}>
                      <span className={metaClass}>
                        {job.location ? (
                          <>
                            <PinIcon className={iconClass} />
                            {job.location}
                          </>
                        ) : null}
                      </span>
                      <span className={metaClass}>
                        {job.category ? (
                          <>
                            <PeopleIcon className={iconClass} />
                            {job.category}
                          </>
                        ) : null}
                      </span>
                      <span className={metaClass}>
                        <ClockIcon className={iconClass} />
                        {job.employmentType}
                      </span>
                      <span className={metaClass}>{job.salary}</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="mt-[30px] text-center md:mt-[71px]">
          <RichText content={v.note} />
        </div>
      </div>
    </section>
  );
}
