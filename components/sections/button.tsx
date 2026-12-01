import Link from "next/link";
import { button, buttonRow, buttonSmall, flushBottom, section } from "@/components/ui/styles";
import { cn } from "@/lib/cn";
import { str, type SectionProps } from "./utils";

/** A single centred button. */
export function ButtonSection({ value: v }: SectionProps) {
  // Live theme sections overlap by 4px at these joins; matched so everything below lines up.
  const spaceAbove = v.spaceAbove !== false;
  return (
    <div
      className={cn(
        section,
        buttonRow,
        // Without space above, the live button also absorbs the 4px text trim of the section above.
        spaceAbove ? "pt-[68px]" : "-mt-[7px] pt-0",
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
