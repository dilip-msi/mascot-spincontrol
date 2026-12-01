"use client";

import { useActionState } from "react";
import { submitJobApplication, type ApplicationState } from "@/lib/actions/submit-job-application";
import { useFormSubmit } from "./use-form-submit";

const initial: ApplicationState = { status: "idle", message: "" };

/** "Submit your application" form on a job page, laid out like the live job board. */
export function JobApplicationForm({ job }: { job: string }) {
  const [state, action, pending] = useActionState(submitJobApplication, initial);
  const onSubmit = useFormSubmit(action);

  if (state.status === "success") {
    return (
      <p role="status" className="job-form__success">
        {state.message}
      </p>
    );
  }

  return (
    <form action={action} onSubmit={onSubmit} className="job-form">
      <input type="hidden" name="job" value={job} />
      {/* Honeypot field, hidden from people. */}
      <div aria-hidden="true" className="visually-hidden">
        <label>
          Leave this empty
          <input type="text" name="company_website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="job-form__field">
        <label htmlFor="job-first-name">First Name</label>
        <input id="job-first-name" name="firstName" type="text" required autoComplete="given-name" />
      </div>
      <div className="job-form__field">
        <label htmlFor="job-last-name">Last Name</label>
        <input id="job-last-name" name="lastName" type="text" autoComplete="family-name" />
      </div>
      <div className="job-form__field">
        <label htmlFor="job-email">Email</label>
        <input id="job-email" name="email" type="email" required autoComplete="email" />
      </div>
      <div className="job-form__field">
        <label htmlFor="job-phone">Phone</label>
        <input id="job-phone" name="phone" type="tel" autoComplete="tel" />
      </div>
      <div className="job-form__field job-form__field--file">
        <label htmlFor="job-resume">Upload Resume</label>
        <input id="job-resume" name="resume" type="file" required accept=".pdf,.doc,.docx" />
      </div>
      <div className="job-form__field">
        <label htmlFor="job-cover-letter">Cover Letter (Optional)</label>
        <textarea id="job-cover-letter" name="coverLetter" />
      </div>

      {state.status === "error" ? (
        <p role="alert" className="job-form__error">
          {state.message}
        </p>
      ) : null}

      <button type="submit" className="job-form__submit" disabled={pending}>
        {pending ? "Sending…" : "Submit Application"}
      </button>
    </form>
  );
}
