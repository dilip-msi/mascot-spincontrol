import type { CSSProperties } from "react";
import { sectionHeading } from "@/components/ui/styles";
import { cn } from "@/lib/cn";
import { num, rows, str, type SectionProps } from "./utils";

/*
 * Live "text columns" grid (Product Concepts, Meet the Team). Items are centred,
 * 16px padding (12px on phones); title 20px (18px phones) 11px under the picture.
 * Small fixed-width pictures sit in a 1000px column; full-column pictures in
 * 1200px with 32px between columns. Landscape pictures are 4:3.
 */
const titleClass =
  "mt-[7px] text-[18px] leading-[24px] tracking-[0.45px] md:mt-[11px] md:text-[20px] md:leading-[26.67px] md:tracking-[0.5px]";

export function ImageGridSection({ value: v }: SectionProps) {
  const items = rows(v.items);
  if (items.length === 0) return null;
  const heading = str(v.heading);
  const imageWidth = num(v.imageWidth, 0);
  const style = {
    "--grid-cols": Math.max(1, num(v.columns, 3)),
    "--grid-cols-mobile": Math.max(1, num(v.mobileColumns, 2)),
  } as CSSProperties;
  return (
    <section
      className={cn(
        "px-(--section-x)",
        v.spaceAbove === true && "pt-(--section-y)",
        v.spaceBelow === true && "pb-(--section-y)",
      )}
      style={style}
    >
      {heading ? <h2 className={cn(sectionHeading, "text-center")}>{heading}</h2> : null}
      <ul
        className={cn(
          "mx-auto grid list-none grid-cols-[repeat(var(--grid-cols-mobile),minmax(0,1fr))] p-0 text-center md:grid-cols-[repeat(var(--grid-cols),minmax(0,1fr))]",
          imageWidth > 0 ? "max-w-[1000px] gap-y-[21px]" : "max-w-page gap-y-8 md:gap-x-8",
        )}
      >
        {items.map((item, i) => (
          <li key={i} className={cn("m-0", imageWidth > 0 && "px-3 md:px-4")}>
            {str(item.image) ? (
              // eslint-disable-next-line @next/next/no-img-element -- content image
              <img
                src={str(item.image)!}
                alt=""
                loading="lazy"
                className={cn(
                  "mx-auto object-cover",
                  v.shape === "landscape" ? "aspect-[4/3]" : "aspect-square",
                  imageWidth > 0 ? "w-(--img-w)" : "w-full",
                )}
                style={imageWidth > 0 ? ({ "--img-w": `${imageWidth}px` } as CSSProperties) : undefined}
              />
            ) : null}
            <div className={imageWidth > 0 ? undefined : "px-3 md:px-4"}>
              {str(item.title) ? <h3 className={titleClass}>{str(item.title)}</h3> : null}
              {str(item.subtitle) || str(item.text) ? (
                <p className="mt-1 md:mt-[6px]">
                  {str(item.subtitle) ? (
                    <>
                      <em>
                        <strong>{str(item.subtitle)}</strong>
                      </em>
                      <br />
                    </>
                  ) : null}
                  {str(item.text)}
                </p>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
