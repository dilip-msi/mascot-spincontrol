"use client";

import { useActionState, useEffect } from "react";
import { submitJobApplication, type ApplicationState } from "@/lib/actions/submit-job-application";
import { cn } from "@/lib/cn";
import { trackEvent } from "@/lib/analytics";
import { visuallyHidden } from "@/components/ui/styles";
import { useFormSubmit } from "./use-form-submit";

const initial: ApplicationState = { status: "idle", message: "" };

/* ----------------------------------------------------------- styles -- */

const field = "mb-[6.5px] md:mb-5";
const fileField = cn(field, "pb-4");

const label = "mb-[5px] block text-[15px] leading-[22.5px] md:text-[16px] md:leading-[24px]";

const control =
  "block w-full rounded-[2px] border-[0.8px] border-[#717171] bg-white px-[13px] py-1 text-[18px] leading-[27px] tracking-[0.8px] text-ink";

const textarea = cn(control, "h-[145px] w-[calc(100%-4px)] resize-y");

// tailwind-merge drops an earlier line-height when the font size changes, so restate it.
const fileInput = cn(control, "h-[45px] border-hairline px-4 py-2 text-[13px] leading-[27px] text-black uppercase");

const submit =
  "mt-[32.5px] cursor-pointer rounded-[2px] border-0 bg-ink px-[30px] py-[10px] text-[18px] leading-[27px] font-light text-white uppercase disabled:opacity-60 md:mt-5";

/* ------------------------------------------------------------- form -- */

/** "Submit your application" form on a job page, laid out like the live job board. */
export function JobApplicationForm({ job }: { job: string }) {
  const [state, action, pending] = useActionState(submitJobApplication, initial);

  // Google Analytics: each sent application shows up live in GA4 → Realtime.
  useEffect(() => {
    if (state.status === "success") trackEvent("job_application", { job });
  }, [state.status, job]);
  const onSubmit = useFormSubmit(action);

  if (state.status === "success") {
    return (
      <p role="status" className="text-center">
        {state.message}
      </p>
    );
  }

  return (
    <form action={action} onSubmit={onSubmit}>
      {/* Hidden and honeypot controls carry the field classes too, as the old
          form-wide selectors styled every label and input. */}
      <input type="hidden" name="job" value={job} className={control} />
      {/* Honeypot field, hidden from people. */}
      <div aria-hidden="true" className={visuallyHidden}>
        <label className={label}>
          Leave this empty
          <input type="text" name="company_website" tabIndex={-1} autoComplete="off" className={control} />
        </label>
      </div>

      <div className={field}>
        <label htmlFor="job-first-name" className={label}>First Name</label>
        <input id="job-first-name" name="firstName" type="text" required autoComplete="given-name" className={control} />
      </div>
      <div className={field}>
        <label htmlFor="job-last-name" className={label}>Last Name</label>
        <input id="job-last-name" name="lastName" type="text" autoComplete="family-name" className={control} />
      </div>
      <div className={field}>
        <label htmlFor="job-email" className={label}>Email</label>
        <input id="job-email" name="email" type="email" required autoComplete="email" className={control} />
      </div>
      <div className={field}>
        <label htmlFor="job-phone" className={label}>Phone</label>
        <input id="job-phone" name="phone" type="tel" autoComplete="tel" className={control} />
      </div>
      <div className={fileField}>
        <label htmlFor="job-resume" className={label}>Upload Resume</label>
        <input id="job-resume" name="resume" type="file" required accept=".pdf,.doc,.docx" className={fileInput} />
      </div>
      <div className={field}>
        <label htmlFor="job-cover-letter" className={label}>Cover Letter (Optional)</label>
        <textarea id="job-cover-letter" name="coverLetter" className={textarea} />
      </div>

      {state.status === "error" ? (
        <p role="alert" className="text-[#d32f2f]">
          {state.message}
        </p>
      ) : null}

      <button type="submit" className={submit} disabled={pending}>
        {pending ? "Sending…" : "Submit Application"}
      </button>
    </form>
  );
}
