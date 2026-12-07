import Link from "next/link";
import { button, buttonRow, buttonSmall, container, flushBottom, section } from "@/components/ui/styles";
import { cn } from "@/lib/cn";
import { str, type SectionProps } from "./utils";

/** A single centred button. */
export function ButtonSection({ value: v }: SectionProps) {
  // Live theme sections overlap by 4px at these joins; matched so everything below lines up.
  const spaceAbove = v.spaceAbove !== false;
  // Claims pages: a plain underlined link on the left ("DOWNLOAD BROCHURE").
  if (v.style === "link") {
    return (
      <div className={cn(section, !spaceAbove && "pt-0", v.spaceBelow !== true && flushBottom)}>
        <div className={container}>
          <Link href={str(v.href) ?? "/"} className="text-[15px] leading-[20px] underline md:text-[16px] md:leading-[22px]">
            {str(v.label)}
          </Link>
        </div>
      </div>
    );
  }
  return (
    <div
      className={cn(
        section,
        buttonRow,
        // Without space above, the live button also absorbs the 4px text trim of the section above.
        spaceAbove ? "pt-7 md:pt-[68px]" : "-mt-[7px] pt-0",
        v.spaceBelow !== true && flushBottom,
        "-mb-1",
      )}
    >
      <Link href={str(v.href) ?? "/"} className={v.size === "small" ? cn(button, buttonSmall) : button}>
        {str(v.label)}
      </Link>
    </div>
  );
}
