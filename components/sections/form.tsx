import { SiteForm } from "@/components/forms/site-form";
import { getSettings } from "@/lib/content";
import { str, type SectionProps } from "./utils";

/** One of the site forms (contact, brochure, volunteer, pledge, clients). */
export async function FormSection({ value: v }: SectionProps) {
  const heading = str(v.heading);
  const settings = await getSettings();
  return (
    <section className="section" style={{ paddingTop: 0 }}>
      <div>
        {heading ? <h2 className="section-heading">{heading}</h2> : null}
        <SiteForm formId={str(v.formId) ?? "contact"} brochureUrl={settings?.brochureUrl || undefined} />
      </div>
    </section>
  );
}
