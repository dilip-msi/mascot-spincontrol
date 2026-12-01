import Link from "next/link";
import { str, type SectionProps } from "./utils";

/** A single centred button. */
export function ButtonSection({ value: v }: SectionProps) {
  // Live theme sections overlap by 4px at these joins; matched so everything below lines up.
  const spaceAbove = v.spaceAbove !== false;
  return (
    <div
      className="section button-row"
      style={{
        paddingTop: spaceAbove ? 68 : 0,
        // Without space above, the live button also absorbs the 4px text trim of the section above.
        marginTop: spaceAbove ? undefined : -7,
        paddingBottom: v.spaceBelow === true ? "var(--section-y)" : 0,
        marginBottom: -4,
      }}
    >
      <Link href={str(v.href) ?? "/"} className={v.size === "small" ? "button button--small" : "button"}>
        {str(v.label)}
      </Link>
    </div>
  );
}
