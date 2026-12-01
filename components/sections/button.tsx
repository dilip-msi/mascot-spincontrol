import Link from "next/link";
import { str, type SectionProps } from "./utils";

/** A single centred button. */
export function ButtonSection({ value: v }: SectionProps) {
  return (
    // Live theme sections overlap by 4px at these joins; matched so everything below lines up.
    <div className="section button-row" style={{ paddingTop: 68, paddingBottom: 0, marginBottom: -4 }}>
      <Link href={str(v.href) ?? "/"} className={v.size === "small" ? "button button--small" : "button"}>
        {str(v.label)}
      </Link>
    </div>
  );
}
