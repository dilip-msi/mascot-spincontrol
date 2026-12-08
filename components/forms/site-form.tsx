"use client";

import { useActionState, useEffect, useRef } from "react";
import { submitForm, type FormState } from "@/lib/actions/submit-form";
import { forms } from "@/lib/forms";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { visuallyHidden } from "@/components/ui/styles";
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

/* ----------------------------------------------------------- styles -- */

// The live HulkApps forms ask for "Lato" without loading it, so visitors see Arial.
const arial = "font-[family-name:Arial,Helvetica,sans-serif]";

const formBase = cn("mx-auto tracking-[1px]", arial);

// Live HulkApps box: 600px, 2px #c7c7c7 border, 35px padding (526px fields). The
// live frame runs 12px past the box (plus the theme's 3px join): 15px below.
const formBoxed = cn(formBase, "mb-[15px] max-w-[600px] border-2 border-[#c7c7c7] px-[35px] pt-[35px] pb-[37px]");

// Contact form: no box, 526px fields, in a fixed 900px frame on the live site.
// Desktop top: 39px field offset inside that frame + 20px for the blank line the
// live page leaves under the address above. Phones: fields inset 37px inside the
// 16px page margin (254px wide at 360px).
const formPlain = cn(formBase, "max-w-[526px] border-0 px-[37px] pt-[58px] pb-[52px] md:px-0 md:pt-[59px]");

const title = cn(arial, "mt-5 mb-[10px] text-[24px] leading-[26.4px] font-bold tracking-[1.05px] text-[#394263]");

// Live HulkApps: 88px per field on desktop, 81px on phones; single dropdowns get
// 10px more room below.
const fieldRow = "mb-[18px] md:mb-[25px]";
const selectRow = "mb-[28px] md:mb-[35px]";

// 26px label, input 29px below its top.
const label = "mb-[3px] block text-[14px] leading-[26px] tracking-[1.05px] text-[#333]";

const control = "h-[34px] w-full rounded-[2px] border border-[#ccc] bg-white px-3 py-[6px] text-[12px] tracking-[0.84px] text-[#333]";

const textarea = cn(control, "block h-[50px] resize-none");

// No native chevron: a 10×8 navy triangle 10px from the right.
const select = cn(
  control,
  `appearance-none bg-[url("data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='10'%20height='8'%3E%3Cpath%20d='M0%201h10L5%208z'%20fill='%23394263'/%3E%3C/svg%3E")] bg-[position:calc(100%-10px)_50%] bg-no-repeat pr-[30px]`,
);

const submit = cn(
  arial,
  "mt-[25px] h-10 w-full cursor-pointer rounded-[2px] border-0 bg-[#333] text-[16px] font-bold tracking-[1.12px] text-white disabled:opacity-60",
);

/* ------------------------------------------------------------- form -- */

/** Website forms, styled like the live site's HulkApps forms. */
export function SiteForm({ formId, brochureUrl }: { formId: string; brochureUrl?: string }) {
  const definition = forms[formId];
  const [state, action, pending] = useActionState(submitForm, initial);
  const onSubmit = useFormSubmit(action);

  useEffect(() => {
    if (state.status !== "success" || !definition) return;
    // Google Analytics: each sent enquiry shows up live in GA4 → Realtime as
    // "generate_lead", named like the email subject (e.g. "Product Enquiry (SPF Value)").
    const service = new URLSearchParams(window.location.search).get("service")?.slice(0, 100) ?? "";
    trackEvent("generate_lead", {
      form_name: formId === "contact" && service ? `Product Enquiry (${service})` : definition.emailName,
      ...(service ? { service } : {}),
    });
    if (definition.redirectToBrochure && brochureUrl) window.location.href = brochureUrl;
  }, [state.status, definition, brochureUrl, formId]);

  // "Inquire Now" on a service page links here with ?service=<name>: pre-fill the
  // claims box and send the test's name and the page with the form, so the email
  // says where the visitor came from.
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    const service = new URLSearchParams(window.location.search).get("service");
    const claims = form.elements.namedItem("claims");
    if (service && claims instanceof HTMLTextAreaElement && !claims.value) claims.value = service;
    const serviceInput = form.elements.namedItem("service");
    if (service && serviceInput instanceof HTMLInputElement) serviceInput.value = service;
    const pageInput = form.elements.namedItem("page");
    if (pageInput instanceof HTMLInputElement) pageInput.value = window.location.pathname + window.location.search;
  }, []);

  if (!definition) return null;

  if (state.status === "success") {
    return (
      <div className={cn(formBoxed, "text-center")} role="status">
        {state.message}
      </div>
    );
  }

  return (
    <form ref={formRef} action={action} onSubmit={onSubmit} className={definition.plain ? formPlain : formBoxed}>
      {definition.plain ? null : <h2 className={title}>{definition.title}</h2>}
      {/* Hidden and honeypot controls carry the field classes too, as the old
          form-wide selectors styled every label and input. */}
      <input type="hidden" name="formId" value={formId} className={control} />
      <input type="hidden" name="service" defaultValue="" className={control} />
      <input type="hidden" name="page" defaultValue="" className={control} />
      {/* Honeypot field, hidden from people. */}
      <div aria-hidden="true" className={visuallyHidden}>
        <label className={label}>
          Leave this empty
          <input type="text" name="company_website" tabIndex={-1} autoComplete="off" className={control} />
        </label>
      </div>

      {definition.fields.map((field) => {
        const id = `${formId}-${field.name}`;
        return (
          <div key={field.name} className={field.type === "select" ? selectRow : fieldRow}>
            <label htmlFor={id} className={label}>
              {field.label}
              {field.required ? "*" : null}
            </label>
            {field.type === "textarea" ? (
              <textarea id={id} name={field.name} required={field.required} className={textarea} />
            ) : field.type === "select" ? (
              <select id={id} name={field.name} required={field.required} defaultValue="" className={select}>
                <option value="" disabled>
                  Please Select
                </option>
                {field.options?.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            ) : field.type === "tel" ? (
              <div className="grid grid-cols-[1fr_1fr] gap-[30px]">
                <select
                  name={`${field.name}_country`}
                  aria-label="Country code"
                  defaultValue="India +91"
                  className={select}
                >
                  {countryCodes.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
                <input
                  id={id}
                  name={field.name}
                  type="tel"
                  required={field.required}
                  autoComplete="tel-national"
                  className={control}
                />
              </div>
            ) : (
              <input
                id={id}
                name={field.name}
                type={field.type}
                required={field.required}
                autoComplete={field.type === "email" ? "email" : undefined}
                className={control}
              />
            )}
          </div>
        );
      })}

      {state.status === "error" ? (
        <p role="alert" className="mb-3 text-[#d32f2f]">
          {state.message}
        </p>
      ) : null}

      <button type="submit" className={submit} disabled={pending}>
        {pending ? "Sending…" : definition.submitLabel}
      </button>
    </form>
  );
}
