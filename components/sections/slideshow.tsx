import { Slideshow, type Slide } from "@/components/ui/slideshow";
import { num, rows, type SectionProps } from "./utils";

/** Homepage banner slideshow. */
export function SlideshowSection({ value: v }: SectionProps) {
  return <Slideshow slides={rows(v.slides) as Slide[]} autoplaySeconds={num(v.autoplaySeconds, 5)} />;
}
