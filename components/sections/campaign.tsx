import Link from "next/link";
import { RichText } from "@/components/ui/rich-text";
import { cn } from "@/lib/cn";
import { str, type SectionProps } from "./utils";

/** Grey native-button look of the live "Join Now" (Arial 13.33px, 45px tall). */
const joinButton = cn(
  "inline-grid h-[45px] min-w-[183px] place-items-center rounded-[2px] bg-[#f0f0f0] px-12",
  "font-[Arial,sans-serif] text-[13.33px] text-black no-underline hover:bg-[#e5e5e5]",
);

/**
 * Pledge With Us campaign block: a logo, a title in a brown badge, centred
 * text and a button.
 */
export function CampaignSection({ value: v }: SectionProps) {
  const logo = str(v.logo);
  const badge = str(v.badge);
  const label = str(v.buttonLabel);
  const href = str(v.buttonLink);
  return (
    <section className="px-(--section-x) pt-px text-center">
      {logo ? (
        // eslint-disable-next-line @next/next/no-img-element -- small fixed-size logo
        <img src={logo} alt="" width={200} height={85} className="mx-auto mb-[13px] h-auto w-[200px]" />
      ) : null}
      {badge ? (
        <h2 className="mt-0 mb-0 pb-[7px] font-heading text-[22px] leading-[29.33px] font-normal">
          <strong className="rounded-[10px] bg-[#aa6a34] px-[10px] py-[3px] text-white">{badge}</strong>
        </h2>
      ) : null}
      <RichText content={v.body} className="rich-text text-center [&_p]:mb-0 [&_p]:text-center [&_p:not(:last-child)]:pb-3 md:[&_p:not(:last-child)]:pb-8" />
      {label && href ? (
        <div className="pt-[29px] pb-[72px] md:pt-[68px]">
          <Link href={href} className={joinButton}>
            {label}
          </Link>
        </div>
      ) : null}
    </section>
  );
}
