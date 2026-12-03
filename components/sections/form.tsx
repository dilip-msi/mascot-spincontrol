import { SiteForm } from "@/components/forms/site-form";
import { section, sectionHeading } from "@/components/ui/styles";
import { getSettings } from "@/lib/content";
import { cn } from "@/lib/cn";
import { forms } from "@/lib/forms";
import { str, type SectionProps } from "./utils";

/** One of the site forms (contact, brochure, volunteer, pledge, clients). */
export async function FormSection({ value: v }: SectionProps) {
  const heading = str(v.heading);
  const formId = str(v.formId) ?? "contact";
  const settings = await getSettings();
  // The unboxed contact form carries its own bottom spacing (live: map starts 52px below).
  const plain = forms[formId]?.plain === true;
  return (
    <section className={cn(section, "pt-0", plain && "pb-0")}>
      <div>
        {heading ? <h2 className={sectionHeading}>{heading}</h2> : null}
        <SiteForm formId={formId} brochureUrl={settings?.brochureFile || undefined} />
      </div>
    </section>
  );
}
