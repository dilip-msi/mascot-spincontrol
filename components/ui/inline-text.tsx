import { parseBold } from "@/lib/inline-format";

/** Renders short CMS text with `**bold**` markers (e.g. blog excerpts). */
export function InlineText({ text }: { text: string }) {
  return (
    <>
      {parseBold(text).map((run, i) => (run.bold ? <strong key={i}>{run.text}</strong> : run.text))}
    </>
  );
}
