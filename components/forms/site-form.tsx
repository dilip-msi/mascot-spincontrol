"use client";

import { useActionState, useEffect, useRef } from "react";
import { submitForm, type FormState } from "@/lib/actions/submit-form";
import { forms } from "@/lib/forms";
import { useFormSubmit } from "./use-form-submit";

const initial: FormState = { status: "idle", message: "" };

// Country codes offered next to phone fields (India first, as on the live forms).
const countryCodes = [
  "India +91",
  "United States +1",
  "United Kingdom +44",
  "United Arab Emirates +971",
  "Singapore +65",
  "Australia +61",
  "Canada +1",
  "Germany +49",
  "France +33",
  "Bangladesh +880",
  "Sri Lanka +94",
  "Nepal +977",
];

/** Website forms, styled like the live site's HulkApps forms. */
export function SiteForm({ formId, brochureUrl }: { formId: string; brochureUrl?: string }) {
  const definition = forms[formId];
  const [state, action, pending] = useActionState(submitForm, initial);
  const onSubmit = useFormSubmit(action);

  useEffect(() => {
    if (state.status === "success" && definition?.redirectToBrochure && brochureUrl) {
      window.location.href = brochureUrl;
    }
  }, [state.status, definition, brochureUrl]);

  // "Inquire Now" on a service page links here with ?service=<name>: pre-fill the claims box.
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    const service = new URLSearchParams(window.location.search).get("service");
    const claims = formRef.current?.elements.namedItem("claims");
    if (service && claims instanceof HTMLTextAreaElement && !claims.value) claims.value = service;
  }, []);

  if (!definition) return null;

  if (state.status === "success") {
    return (
      <div className="site-form" role="status" style={{ textAlign: "center" }}>
        {state.message}
      </div>
    );
  }

  return (
    <form ref={formRef} action={action} onSubmit={onSubmit} className={definition.plain ? "site-form site-form--plain" : "site-form"}>
      {definition.plain ? null : <h2 className="site-form__title">{definition.title}</h2>}
      <input type="hidden" name="formId" value={formId} />
      {/* Honeypot field, hidden from people. */}
      <div aria-hidden="true" className="visually-hidden">
        <label>
          Leave this empty
          <input type="text" name="company_website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {definition.fields.map((field) => {
        const id = `${formId}-${field.name}`;
        return (
          <div key={field.name} className="site-form__field">
            <label htmlFor={id}>
              {field.label}
              {field.required ? "*" : null}
            </label>
            {field.type === "textarea" ? (
              <textarea id={id} name={field.name} required={field.required} />
            ) : field.type === "select" ? (
              <select id={id} name={field.name} required={field.required} defaultValue="">
                <option value="" disabled>
                  Please Select
                </option>
                {field.options?.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            ) : field.type === "tel" ? (
              <div className="site-form__phone">
                <select name={`${field.name}_country`} aria-label="Country code" defaultValue="India +91">
                  {countryCodes.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
                <input id={id} name={field.name} type="tel" required={field.required} autoComplete="tel-national" />
              </div>
            ) : (
              <input
                id={id}
                name={field.name}
                type={field.type}
                required={field.required}
                autoComplete={field.type === "email" ? "email" : undefined}
              />
            )}
          </div>
        );
      })}

      {state.status === "error" ? (
        <p role="alert" className="site-form__error">
          {state.message}
        </p>
      ) : null}

      <button type="submit" className="site-form__submit" disabled={pending}>
        {pending ? "Sending…" : definition.submitLabel}
      </button>
    </form>
  );
}
