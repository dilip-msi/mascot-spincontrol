import Link from "next/link";
import { getFooter } from "@/lib/content";
import { cn } from "@/lib/cn";
import { socialIcons, WhatsappIcon } from "@/components/ui/icons";

/** Social icon hover colours, as on the live theme. */
const socialHover: Record<keyof typeof socialIcons, string> = {
  facebook: "hover:text-[#49659d]",
  youtube: "hover:text-[red]",
  linkedin: "hover:text-[#0077b5]",
  instagram: "hover:text-[#e1306c]",
  x: "hover:text-[#09aeec]",
};

/*
 * Live desktop footer (from its top edge): headings at 59px, text 96px, bottom
 * row 328px, footer 416px tall at 1440px. Live phone footer: stacked,
 * centred blocks; 16px headings; 27px link rows; 44×56 social tap targets with
 * 20px icons.
 */
export async function SiteFooter() {
  const footer = await getFooter();
  if (!footer) return null;

  const social = (
    <ul className="mt-[17px] -mb-[21px] flex justify-center gap-0 md:mt-[10px] md:mb-0 md:justify-normal md:gap-4">
      {footer.social.map((s, i) => {
        const Icon = socialIcons[s.platform];
        return s.url ? (
          <li key={i}>
            <a
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={s.platform}
              className={cn("inline-flex px-3 pt-[14px] pb-[22px] md:-mx-2 md:p-2", socialHover[s.platform])}
            >
              <Icon className="size-5 fill-current md:size-4" />
            </a>
          </li>
        ) : null;
      })}
    </ul>
  );

  return (
    <>
      <footer className="bg-brand px-4 pt-4 pb-[31px] text-center text-white md:px-12 md:pt-[43px] md:pb-16 md:text-start">
        {/*
         * Live: three flexible columns (35% / 30% / 35%) with 16px padding. The first
         * column's text sits left (max 400px); the others are centred in their column
         * (Quick links as wide as its longest link, Address up to 400px).
         */}
        <div className="grid grid-cols-[1fr] gap-0 md:grid-cols-[35fr_30fr_35fr] md:pb-4">
          {footer.columns.map((column, i) => (
            <div key={i} className="pt-3 pb-7 md:p-4">
              <div
                className={cn(
                  "md:max-w-[400px]",
                  i > 0 && (column.links.length > 0 ? "md:mx-auto md:w-fit" : "md:mx-auto md:w-full"),
                )}
              >
                {column.heading ? (
                  <h2 className="mb-3 text-[16px] leading-[21.33px] tracking-[0.4px] md:mb-[11px] md:text-[19px] md:leading-[25.33px] md:tracking-[0.475px] md:whitespace-nowrap">
                    {column.heading}
                  </h2>
                ) : null}
                {column.boldText ? <p className="font-bold whitespace-pre-line">{column.boldText}</p> : null}
                {column.text ? <p>{column.text}</p> : null}
                {column.links.length > 0 ? (
                  <ul className="leading-[19px]">
                    {column.links.map((l, j) => (
                      <li key={j} className={j > 0 ? "mt-2 md:mt-0" : undefined}>
                        <Link href={l.href}>{l.label}</Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {column.showSocial ? social : null}
              </div>
            </div>
          ))}
        </div>
        {/* Bottom row (held "Powered by Shopify" on the live site): same height, editable text. */}
        <div className="mt-4 min-h-6 text-center text-[15px] leading-[24px]">{footer.bottomText}</div>
      </footer>

      {footer.whatsappNumber ? (
        <a
          className="fixed right-5 bottom-5 z-90 grid size-[54px] place-items-center rounded-[50%] bg-[#25d366] [box-shadow:0_2px_8px_rgb(0_0_0/0.25)]"
          href={`https://wa.me/${footer.whatsappNumber}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with us on WhatsApp"
        >
          <WhatsappIcon className="size-[30px] fill-white" />
        </a>
      ) : null}
    </>
  );
}
