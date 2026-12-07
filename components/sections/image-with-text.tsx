import type { CSSProperties } from "react";
import Link from "next/link";
import { RichText } from "@/components/ui/rich-text";
import { button, sectionLight } from "@/components/ui/styles";
import { cn } from "@/lib/cn";
import { num, str, type SectionProps } from "./utils";

/**
 * Desktop layout per image side (homepage "Global CRO"). Live: the text column is
 * half the width up to 532px, the 2:1 image takes the rest; both centred
 * vertically, text padded 25px top/bottom. Phones: a square image inset 16px, then the text.
 */
const layouts: Record<string, { grid: string; media: string; content: string }> = {
  right: {
    grid: "md:grid-cols-[min(50%,532px)_minmax(0,1fr)]",
    media: "md:order-2",
    content: "md:py-[25px] md:pr-8 md:pl-12",
  },
  left: {
    grid: "md:grid-cols-[minmax(0,1fr)_min(50%,532px)]",
    media: "",
    content: "md:py-[25px] md:pr-12 md:pl-8",
  },
};

/*
 * "Half and half" (Turnkey Advice): a 5:4 image flush to the page edge (758px of
 * 1440), a 32px gap, then the text (48px from the other edge), centred
 * vertically. Phones: the image inset 16px with its own shape, text below.
 */
const halfHeading =
  "mb-[5px] text-[22px] leading-[27.5px] tracking-[0.55px] md:mb-[5px] md:text-[28px] md:leading-[35px] md:tracking-[0.7px]";

function HalfImageWithText({ value: v }: SectionProps) {
  const heading = str(v.heading);
  const imageLeft = str(v.imagePosition) === "left";
  const mobileRatio = num(v.mobileAspectRatio, 1) || 1;
  return (
    <section
      className={cn(
        "grid grid-cols-[1fr] items-center px-4 py-8 md:px-0 md:py-0",
        imageLeft ? "md:grid-cols-[758fr_682fr]" : "md:grid-cols-[682fr_758fr]",
        v.background === "light" && sectionLight,
      )}
      style={{ "--iwt-mobile-aspect": mobileRatio } as CSSProperties}
    >
      <div className={cn("-order-1", !imageLeft && "md:order-2")}>
        {str(v.image) ? (
          // eslint-disable-next-line @next/next/no-img-element -- full-bleed half image
          <img
            src={str(v.image)!}
            alt=""
            loading="lazy"
            className="aspect-(--iwt-mobile-aspect) w-full object-cover md:aspect-[5/4]"
          />
        ) : null}
      </div>
      <div className={cn("pt-[43px]", imageLeft ? "md:pt-0 md:pr-12 md:pl-8" : "md:pt-0 md:pr-8 md:pl-12")}>
        {heading ? <h2 className={halfHeading}>{heading}</h2> : null}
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

/*
 * "Centred column" (What We Do, Process, Product Concepts): image and text side by
 * side in a 1000px column, 32px apart, text centred vertically. Live widths: image
 * left 484 | text 484; text 468 | image right 500. Optional 72px above/below.
 * Phones: image inset 16px, then the text centred below it.
 */
function MediumImageWithText({ value: v }: SectionProps) {
  const heading = str(v.heading);
  const imageLeft = str(v.imagePosition) === "left";
  const ratio = num(v.imageAspectRatio, 1.7857) || 1.7857;
  const mobileRatio = num(v.mobileAspectRatio, 1) || 1;
  return (
    <section
      className={cn(
        "px-4 pt-8 pb-7 md:px-(--section-x) md:py-0",
        v.spaceAbove === true && "md:pt-[72px]",
        v.spaceBelow === true && "md:pb-[72px]",
        v.background === "light" && sectionLight,
      )}
      style={{ "--iwt-aspect": ratio, "--iwt-mobile-aspect": mobileRatio } as CSSProperties}
    >
      <div
        className={cn(
          "mx-auto grid max-w-[1000px] grid-cols-[1fr] items-center md:gap-x-8",
          imageLeft ? "md:grid-cols-[484fr_484fr]" : "md:grid-cols-[468fr_500fr]",
        )}
      >
        <div className={cn(!imageLeft && "md:order-2")}>
          {str(v.image) ? (
            // eslint-disable-next-line @next/next/no-img-element -- content image
            <img
              src={str(v.image)!}
              alt=""
              loading="lazy"
              className="aspect-(--iwt-mobile-aspect) w-full object-cover md:aspect-(--iwt-aspect)"
            />
          ) : null}
        </div>
        <div className="pt-[42px] text-center md:pt-0 md:text-left">
          {heading ? (
            <h2 className="mb-[2px] text-[22px] leading-[27.5px] tracking-[0.55px] md:mb-[5px] md:text-[28px] md:leading-[35px] md:tracking-[0.7px]">
              {heading}
            </h2>
          ) : null}
          <RichText content={v.body} className="rich-text [&_ul]:text-left" />
          {str(v.buttonLabel) && str(v.buttonLink) ? (
            <Link href={str(v.buttonLink)!} className={cn(button, "mt-6")}>
              {str(v.buttonLabel)}
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/** Image beside text: wide 2:1 split (homepage "Global CRO"), half and half (Turnkey Advice) or a centred column. */
export function ImageWithTextSection(props: SectionProps) {
  if (props.value.layout === "half") return <HalfImageWithText {...props} />;
  if (props.value.layout === "medium") return <MediumImageWithText {...props} />;
  const { value: v } = props;
  const heading = str(v.heading);
  const side = str(v.imagePosition) ?? "right";
  const layout = layouts[side] ?? {
    grid: layouts.right.grid,
    media: "md:order-none",
    content: layouts.right.content,
  };
  return (
    <section
      className={cn(
        "grid grid-cols-[1fr] items-center px-4 pt-8 pb-7 md:px-0 md:py-0",
        layout.grid,
        v.background === "light" && sectionLight,
      )}
    >
      <div className={cn("-order-1", layout.media)}>
        {str(v.image) ? (
          // eslint-disable-next-line @next/next/no-img-element -- full-bleed half image
          <img src={str(v.image)!} alt="" loading="lazy" className="aspect-square w-full object-cover md:aspect-[2/1]" />
        ) : null}
      </div>
      <div className={cn("pt-[43px]", layout.content)}>
        {heading ? (
          <h2 className="mb-[2px] text-[22px] leading-[27.5px] tracking-[0.55px] md:mb-[5px] md:text-[28px] md:leading-[35px] md:tracking-[0.7px]">
            {heading}
          </h2>
        ) : null}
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
