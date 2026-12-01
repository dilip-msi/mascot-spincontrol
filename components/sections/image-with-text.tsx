import Link from "next/link";
import { RichText } from "@/components/ui/rich-text";
import { button, sectionLight } from "@/components/ui/styles";
import { cn } from "@/lib/cn";
import { str, type SectionProps } from "./utils";

/**
 * Desktop layout per image side. Live split: 532px text / 893px image at 1425px
 * (2:1 image). On phones the image always comes first, above the text.
 */
const layouts: Record<string, { grid: string; media: string; content: string }> = {
  right: {
    grid: "md:grid-cols-[minmax(0,532fr)_minmax(0,893fr)]",
    media: "md:order-2",
    content: "md:py-[28px] md:pr-8 md:pl-12",
  },
  left: {
    grid: "md:grid-cols-[minmax(0,893fr)_minmax(0,532fr)]",
    media: "",
    content: "md:py-[28px] md:pr-12 md:pl-8",
  },
};

/** Half image / half text split (e.g. "Global CRO" on the homepage). */
export function ImageWithTextSection({ value: v }: SectionProps) {
  const heading = str(v.heading);
  const side = str(v.imagePosition) ?? "right";
  const layout = layouts[side] ?? {
    grid: layouts.right.grid,
    media: "md:order-none",
    content: layouts.right.content,
  };
  return (
    <section className={cn("grid grid-cols-[1fr] items-start", layout.grid, v.background === "light" && sectionLight)}>
      <div className={cn("-order-1", layout.media)}>
        {str(v.image) ? (
          // eslint-disable-next-line @next/next/no-img-element -- full-bleed half image
          <img src={str(v.image)!} alt="" loading="lazy" className="aspect-[2/1] w-full object-cover" />
        ) : null}
      </div>
      <div className={cn("px-4 py-8", layout.content)}>
        {heading ? <h2 className="mb-[5px] text-[28px] leading-[35px]">{heading}</h2> : null}
        <RichText content={v.body} />
        {str(v.buttonLabel) && str(v.buttonLink) ? (
          <Link href={str(v.buttonLink)!} className={cn(button, "mt-6")}>
            {str(v.buttonLabel)}
          </Link>
        ) : null}
      </div>
    </section>
  );
}
